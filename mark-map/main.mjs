const Be = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class st extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const zn = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function c(t) {
  throw new st(t);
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
  function s(a) {
    const u = J(a);
    return n += u, (u > 32768 || n > 65536) && c("Resource_limit"), a;
  }
  function r(a, u) {
    if ((++e > 4096 || u > 16 || (n += 16) > 65536) && c("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || c("Invalid_request"), a;
    (typeof a != "object" || i.has(a)) && c("Invalid_request");
    const d = Array.isArray(a), p = Object.getPrototypeOf(a);
    (d ? p !== Array.prototype : p !== Object.prototype && p !== null) && c("Invalid_request"), i.add(a);
    try {
      const _ = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(_).some((w) => typeof w != "string") && c("Invalid_request"), d)
        return a.length > 4096 && c("Resource_limit"), Object.keys(_).length !== a.length + 1 && c("Invalid_request"), Array.from({ length: a.length }, (w, A) => {
          const q = _[String(A)];
          return (!q || !("value" in q)) && c("Invalid_request"), r(q.value, u + 1);
        });
      const g = /* @__PURE__ */ Object.create(null);
      for (const w of Object.keys(_)) {
        const A = _[w];
        "value" in A || c("Invalid_request"), g[s(w)] = r(A.value, u + 1);
      }
      return g;
    } finally {
      i.delete(a);
    }
  }
  return r(t, 0);
}
function C(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && c("Invalid_request"), t;
  if (typeof t == "string")
    return $(t), t.length || c("Invalid_request"), t;
  const e = $(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && c("Invalid_request"), { uuid: e.uuid };
}
function Re(t) {
  if (t === void 0) return !1;
  const e = $(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && c("Invalid_request"), e.includeChildren === !0;
}
function Un(t) {
  typeof t != "string" && c("Invalid_request"), $(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || c("Invalid_request"), e;
}
function it(t) {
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
  for (const [s, r] of i)
    Wt(s), r === null ? e || c("Invalid_request") : typeof r != "string" && typeof r != "number" && typeof r != "boolean" && c("Unsupported");
  return Object.fromEntries(i);
}
function Xn(t) {
  const e = $(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [n, i] of Object.entries(e))
    (n === "uuid" || n === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && c("Invalid_request"), n === "keepUUID" && i && c("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function Ln(t) {
  const e = $(t);
  let n = 0, i = 0;
  const s = (r) => {
    ++n > 32 && c("Resource_limit"), (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
    for (const u of Object.keys(r))
      (u === "uuid" || u === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(u) || c("Invalid_request");
    typeof r.content != "string" && c("Invalid_request");
    const a = Mt(
      "properties" in r ? r.properties : {}
    );
    return i += Object.keys(a).length, i > 32 && c("Resource_limit"), "children" in r && !Array.isArray(r.children) && c("Invalid_request"), {
      content: at(r.content),
      properties: a,
      children: Array.isArray(r.children) ? r.children.map(s) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(s);
}
function ze(t) {
  const e = $(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "properties")) && c("Invalid_request"), Mt("properties" in e ? e.properties : {});
}
function Wt(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && c("Invalid_request"), J(t) > 64 && c("Resource_limit"), t;
}
function at(t) {
  return typeof t != "string" && c("Invalid_request"), $(t);
}
function Dn(t, e, n = !1) {
  if (t === void 0) return;
  const i = $(t);
  (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
  for (const [s, r] of Object.entries(i))
    e.includes(s) || c("Invalid_request"), n && typeof r != "boolean" && c("Invalid_request"), (!n || r !== !1) && c("Unsupported");
}
function Hn(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || c("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > Be.length || e.some((n) => !Be.includes(n)) || new Set(e).size !== e.length) && c("Invalid_request"), it({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let Ct = null, Ft = null, ae = !1, pt = !1;
const _t = /* @__PURE__ */ new Set(), le = [], Gt = [];
let ce = 0;
function pe(t) {
  return _t.add(t), Promise.prototype.then.call(
    t,
    () => _t.delete(t),
    () => _t.delete(t)
  ), t;
}
class Wn extends Promise {
  then(e, n) {
    return pe(super.then(e, n));
  }
}
function m(t) {
  if (!Ct) return Promise.reject(new st("Invalid_request"));
  const e = t(Ct).catch((n) => {
    throw typeof n == "string" && zn.has(n) ? new st(n) : n;
  });
  return pe(e);
}
function Fn(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new st("Unsupported")) : ae ? t === void 0 ? Promise.resolve() : Promise.reject(new st("Unsupported")) : new Wn(
    (e, n) => le.push({ callback: t, resolve: e, reject: n })
  );
}
function vt(t, e) {
  const n = e.map((i) => {
    if (i instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(i, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && c("Invalid_request"), s.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify($(i));
  }).join(" ");
  ce += J(n), (ce > 8192 || Gt.length >= 32) && c("Resource_limit"), Gt.push({ level: t, text: n });
}
function Ue(t, ...e) {
  (typeof t != "string" || !t.length) && c("Invalid_request");
  const n = $({ query: t, inputs: e });
  return m(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const tn = /* @__PURE__ */ new Map(), Xe = /* @__PURE__ */ new Map();
function Gn(t) {
  return m(
    (e) => e.allocateCallback(
      (n, i) => Tt(n, async () => (await t(i ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && c("Invalid_request"), e.slot));
}
function Yn(t, e, n) {
  n.set(t, e);
  let i = Xe.get(t);
  return i || (i = Gn((s) => {
    const r = tn.get(t);
    if (r) return r(s);
  }), Xe.set(t, i)), i;
}
function _e(t) {
  for (const [e, n] of t) tn.set(e, n);
}
async function xt(t, e, n, i) {
  if (e > 64 && c("Resource_limit"), t !== null && typeof t == "object" && ge.has(t))
    return xt(t.value, e, n, i);
  if (typeof t == "function")
    return { slot: await Yn(n.join("/"), t, i) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return J(t) > 65536 && c("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || c("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && c("Resource_limit");
    const s = [];
    for (let r = 0; r < t.length; r++)
      s.push(await xt(t[r], e + 1, [...n, String(r)], i));
    return s;
  }
  if (typeof t == "object") {
    const s = Object.getPrototypeOf(t);
    s !== Object.prototype && s !== null && c("Invalid_request");
    const r = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(t))
      J(a) > 128 && c("Resource_limit"), r[a] = await xt(
        t[a],
        e + 1,
        [...n, a],
        i
      );
    return r;
  }
  c("Invalid_request");
}
const ue = /* @__PURE__ */ new Map();
let ie = !1;
function Kn() {
  if (ie || ue.size === 0) return;
  ie = !0;
  const t = Promise.resolve().then(async () => {
    ie = !1;
    for (const [e, n] of ue)
      try {
        const i = /* @__PURE__ */ new Map(), s = await xt(await n(), 0, [e], i);
        await m((r) => r.setUiTree(e, s)), _e(i);
      } catch (i) {
        if (i instanceof st && i.code === "Invalid_request")
          return;
        vt("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  pe(t);
}
const ge = /* @__PURE__ */ new WeakSet();
function Vn(t) {
  let e = t;
  const n = {
    get value() {
      return e;
    },
    set value(i) {
      Object.is(i, e) || (e = i, Kn());
    }
  };
  return ge.add(n), n;
}
function Zn(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request"), J(t) > 64 && c("Resource_limit"), t;
}
function z(t, e, n) {
  for (const i of Object.keys(t))
    e.includes(i) || c("Invalid_request");
  typeof n != "string" && c("Invalid_request");
}
function M(t, e) {
  return Object.freeze({ type: t, ...e });
}
const k = it({
  text(t) {
    return typeof t == "string" ? M("text", { content: t }) : (z(t, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), M("text", t));
  },
  button(t) {
    return z(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && c("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && c("Invalid_request"), M("button", t);
  },
  input(t) {
    return z(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && c("Invalid_request"), M("text-input", t);
  },
  checkbox(t) {
    return z(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && c("Invalid_request"), M("checkbox", t);
  },
  link(t) {
    return z(t, ["label", "url"], "link"), M("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? M("column", { children: t }) : (z(t, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "column"), M("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? M("row", { children: t }) : (z(t, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "children"], "row"), M("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return M("grid", { columns: 1, children: t });
    z(t, ["columns", "gap", "padding", "children"], "grid");
    const n = t.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && ge.has(n)) && c("Invalid_request"), M("grid", { ...t, children: e ?? t.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(t) {
    return z(t, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), M("circle", t);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(t) {
    return z(t, ["value", "label", "onChange"], "slider"), typeof t.onChange != "function" && c("Invalid_request"), M("slider", t);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(t, e) {
    return Array.isArray(t) ? M("overlay", { children: t }) : (z(t, ["alignment", "children"], "overlay"), M("overlay", { ...t, children: e ?? t.children }));
  },
  align(t) {
    return z(t, ["alignment", "child"], "align"), M("align", t);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(t) {
    return z(t, ["child", "opacity", "onHover"], "hoverable"), typeof t.onHover != "function" && c("Invalid_request"), M("hoverable", t);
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
    return Array.isArray(t) ? M("canvas", { children: t }) : (z(t, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function" || t.onWheel !== void 0 && typeof t.onWheel != "function" || t.onMeasure !== void 0 && typeof t.onMeasure != "function" || t.panEnabled !== void 0 && typeof t.panEnabled != "boolean") && c("Invalid_request"), M("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return z(t, ["key", "x", "y", "measure", "child"], "positioned"), t.measure !== void 0 && typeof t.measure != "boolean" && c("Invalid_request"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return z(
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
    return z(t, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), M("image", t);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(t) {
    return z(t, ["tex", "display", "color", "fontSize"], "math"), M("math", t);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return z(t, ["uuid", "editable"], "block"), M("block", t);
  }
});
function se(t, e, n) {
  if (!pt) return Promise.reject(new st("Unsupported"));
  typeof n != "function" && c("Invalid_request");
  const i = $(e);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && c("Invalid_request"), t === "shortcut" && typeof i.binding != "string" && c("Invalid_request");
  const s = {
    kind: t,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (s.icon = i.icon), typeof i.binding == "string" && (s.binding = i.binding), m(
    (r) => r.registerChrome(
      $(s),
      (a) => Tt(a, async () => (await n(), []))
    )
  );
}
function Le(t) {
  const e = $(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const n = e.kind, i = Object.keys(e);
  if (n === "page") {
    const s = e.title, r = e.uuid;
    if (typeof s == "string" && s.length > 0 && i.length === 2)
      return { kind: n, title: s };
    if (typeof r == "string" && i.length === 2) return { kind: n, uuid: r };
    c("Invalid_request");
  }
  if (n === "block") {
    const s = e.uuid;
    if (typeof s == "string" && i.length === 2) return { kind: n, uuid: s };
    c("Invalid_request");
  }
  if (n === "journal") {
    const s = e.date;
    if (typeof s == "string" && i.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(s))
      return { kind: n, date: s };
    c("Invalid_request");
  }
  c("Invalid_request");
}
const De = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, He = { settings: !1, theme: !1, graph: !1, key: !1 };
function Ht(t, e) {
  return typeof e != "function" && c("Invalid_request"), De[t].push(e), He[t] ? Promise.resolve() : m(
    (n) => n.subscribeEvent(
      t,
      (i, s) => Tt(i, async () => {
        const r = $(s);
        for (const a of De[t]) await a(r);
        return [];
      })
    )
  ).then(() => {
    He[t] = !0;
  });
}
async function We(t, e, n) {
  typeof n != "function" && c("Invalid_request");
  const i = $(e), s = ["key", "title", "width", "height", "chrome"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((p) => !s.includes(p)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1) || i.chrome !== void 0 && i.chrome !== "framed" && i.chrome !== "frameless") && c("Invalid_request"), (J(i.key) > 64 || J(i.title) > 128) && c("Resource_limit");
  const r = i.key, a = { key: r, title: i.title, kind: t };
  typeof i.width == "number" && (a.width = i.width), typeof i.height == "number" && (a.height = i.height), typeof i.chrome == "string" && (a.chrome = i.chrome), await m((p) => p.registerSurface(a)), ue.set(r, n);
  const u = /* @__PURE__ */ new Map(), d = await xt(await n(), 0, [r], u);
  await m((p) => p.setUiTree(r, d)), _e(u);
}
const x = it({
  ready: Fn,
  get baseInfo() {
    return Ft || c("Invalid_request"), Ft;
  },
  Editor: it({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && c("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await m((n) => n.setBulletThreading(e));
    },
    insertBatchBlock(t, e, n = {}) {
      const i = C(t), s = Ln(e), r = Xn(n);
      return m((a) => a.insertBatchBlock(i, s, r));
    },
    prependBlockInPage(t, e, n = {}) {
      const i = C(t), s = at(e), r = ze(n);
      return m(
        (a) => a.insertPageBlock(i, s, "prepend", r)
      );
    },
    appendBlockInPage(t, e, n = {}) {
      const i = C(t), s = at(e), r = ze(n);
      return m(
        (a) => a.insertPageBlock(i, s, "append", r)
      );
    },
    patchBlockProperties(t, e) {
      const n = C(t), i = Mt(e, !0);
      return m((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const n = C(t), i = Mt(e);
      return m((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(t, e, n = {}) {
      const i = C(t), s = at(e), r = $(n);
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      const { properties: a = {}, ...u } = r, d = Mt(a), p = ne(u);
      return m(
        (_) => _.createBlockWithProperties(i, s, p, d)
      );
    },
    getCurrentPageBlocksTree() {
      return m((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return m((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const n = C(t), i = Un(e);
      return m((s) => s.getBlockProperty(n, i));
    },
    getPageProperties(t) {
      const e = C(t);
      return m((n) => n.getPageProperties(e));
    },
    getTodayPage() {
      return m((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && c("Unsupported"), m((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = C(t);
      return m((n) => n.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = C(t);
      return m((n) => n.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = C(t);
      return m((n) => n.removeBlock(e));
    },
    moveBlock(t, e, n = {}) {
      const i = C(t), s = C(e), r = $(n);
      return (!r || typeof r != "object" || Array.isArray(r) || Object.entries(r).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || r.before && r.children) && c("Invalid_request"), m((a) => a.moveBlock(i, s, r));
    },
    createPage(t, e, n = {}) {
      const i = at(t), s = $(n);
      if (i.trim() || c("Invalid_request"), e !== void 0) {
        const r = $(e);
        (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request"), Object.keys(r).length && c("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const [r, a] of Object.entries(s))
        r === "customUUID" ? (typeof a != "string" && c("Invalid_request"), ne({ customUUID: a })) : r === "redirect" ? a !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(r) ? c("Unsupported") : c("Invalid_request");
      return m((r) => r.createPage(i, s));
    },
    renamePage(t, e) {
      const n = C(t), i = at(e);
      return i.trim() || c("Invalid_request"), m((s) => s.renamePage(n, i));
    },
    deletePage(t) {
      const e = C(t);
      return m((n) => n.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = C(t);
      return m((n) => n.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = C(t);
      return m((n) => n.getSiblingBlock("next", e));
    },
    async checkEditing() {
      return (await m((t) => t.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await m((t) => t.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => m((t) => t.getCurrentBlock()),
    getCurrentPage: () => m((t) => t.getCurrentPage()),
    getBlock(t, e) {
      const n = Re(e), i = C(t);
      return m(
        (s) => n ? s.getBlockTree(i) : s.getBlock(i)
      );
    },
    getPage(t, e) {
      Re(e) && c("Unsupported");
      const n = C(t);
      return m((i) => i.getPage(n));
    },
    getBlockProperties(t) {
      const e = C(t);
      return m((n) => n.getBlockProperties(e));
    },
    insertBlock(t, e, n) {
      const i = C(t), s = at(e), r = ne(n);
      return m((a) => a.insertBlock(i, s, r));
    },
    updateBlock(t, e, n = {}) {
      const i = C(t), s = at(e), r = $(n);
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      for (const u of Object.keys(r))
        u === "schema" && c("Unsupported"), u !== "properties" && c("Invalid_request");
      const a = "properties" in r ? r.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && c("Invalid_request"), Object.keys(a).length > 32 && c("Resource_limit");
      for (const [u, d] of Object.entries(a))
        Wt(u), d !== null && !["string", "number", "boolean"].includes(typeof d) && c("Unsupported");
      return m(
        (u) => u.updateBlock(
          i,
          s,
          a
        )
      );
    },
    upsertBlockProperty(t, e, n, i) {
      const s = C(t), r = Wt(e), a = $(n);
      return a === null && c("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && c("Unsupported"), Dn(i, ["reset", "entityId"], !0), m((u) => u.upsertBlockProperty(s, r, a));
    },
    removeBlockProperty(t, e) {
      const n = C(t), i = Wt(e);
      return m((s) => s.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(t) {
      const e = C(t);
      return m((n) => n.getPageLinkedReferences(e));
    }
  }),
  DB: it({
    q: Ue,
    datascriptQuery: Ue
  }),
  state: Vn,
  ui: k,
  useSettingsSchema(t) {
    if (!pt) return Promise.reject(new st("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && c("Invalid_request");
    const e = t.map((n) => {
      const i = $(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && c("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && c("Invalid_request"), i;
    });
    return m((n) => n.useSettingsSchema(e));
  },
  Settings: it({
    async all() {
      const t = await m((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    },
    async get(t) {
      const e = await m((i) => i.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
      const n = e;
      return Object.prototype.hasOwnProperty.call(n, t) ? n[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request");
      const n = $(e);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && c("Unsupported"), m((i) => i.updateSetting(t, n));
    }
  }),
  UI: it({
    registerPanel(t) {
      if (!pt) return Promise.reject(new st("Unsupported"));
      const e = $(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && c("Invalid_request"), (J(e.key) > 64 || J(e.title) > 128) && c("Resource_limit");
      const n = { key: e.key, title: e.title };
      return m((i) => i.registerSurface(n));
    },
    async setTree(t, e) {
      const n = Zn(t), i = /* @__PURE__ */ new Map(), s = await xt(e, 0, [n], i);
      await m((r) => r.setUiTree(n, s)), _e(i);
    },
    async panel(t, e) {
      return We("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return We("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && c("Invalid_request"), await m((n) => n.setSurfaceVisible(t, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(t) {
      return Ht("key", t);
    }
  }),
  App: it({
    navigate(t) {
      return m((e) => e.navigate(Le(t)));
    },
    openInSidebar(t) {
      return m((e) => e.openInSidebar(Le(t)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return m((t) => t.navigateBack());
    },
    navigateForward() {
      return m((t) => t.navigateForward());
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
      const t = $(await m((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    }
  }),
  Commands: it({
    registerEditorCommand(t, e) {
      if (!pt) return Promise.reject(new st("Unsupported"));
      typeof e != "function" && c("Invalid_request");
      const n = $(t);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((s) => {
        const r = s.codePointAt(0);
        return r < 32 || r >= 127 && r <= 159;
      })) && c("Invalid_request"), (J(n.key) > 64 || J(n.label) > 128) && c("Resource_limit");
      const i = { key: n.key, label: n.label };
      return m(
        (s) => s.registerEditorCommand(
          i,
          (r) => Tt(r, async () => {
            const a = await e();
            return $(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: x });
Object.defineProperty(globalThis, "console", {
  value: it({
    log: (...t) => vt("info", t),
    info: (...t) => vt("info", t),
    warn: (...t) => vt("warn", t),
    error: (...t) => vt("error", t),
    debug: (...t) => vt("debug", t)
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
        await m((i) => i.log(n.level, n.text));
      }
      ce = 0;
    } finally {
      Ct = null;
    }
  }
}
async function es(t) {
  if (pt && c("Invalid_request"), ae) return [];
  pt = !0;
  try {
    return await Tt(t, async () => {
      Ft = Hn(await m((n) => n.getPluginInfo())), ae = !0;
      const e = [];
      for (const n of le.splice(0))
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
    for (const n of le.splice(0))
      n.reject(e);
    throw e;
  } finally {
    pt = !1;
  }
}
function Qn(t) {
  var e = 0, n = t.children, i = n && n.length;
  if (!i) e = 1;
  else for (; --i >= 0; ) e += n[i].value;
  t.value = e;
}
function Jn() {
  return this.eachAfter(Qn);
}
function ti(t) {
  var e = this, n, i = [e], s, r, a;
  do
    for (n = i.reverse(), i = []; e = n.pop(); )
      if (t(e), s = e.children, s) for (r = 0, a = s.length; r < a; ++r)
        i.push(s[r]);
  while (i.length);
  return this;
}
function ei(t) {
  for (var e = this, n = [e], i, s; e = n.pop(); )
    if (t(e), i = e.children, i) for (s = i.length - 1; s >= 0; --s)
      n.push(i[s]);
  return this;
}
function ni(t) {
  for (var e = this, n = [e], i = [], s, r, a; e = n.pop(); )
    if (i.push(e), s = e.children, s) for (r = 0, a = s.length; r < a; ++r)
      n.push(s[r]);
  for (; e = i.pop(); )
    t(e);
  return this;
}
function ii(t) {
  return this.eachAfter(function(e) {
    for (var n = +t(e.data) || 0, i = e.children, s = i && i.length; --s >= 0; ) n += i[s].value;
    e.value = n;
  });
}
function si(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function ri(t) {
  for (var e = this, n = oi(e, t), i = [e]; e !== n; )
    e = e.parent, i.push(e);
  for (var s = i.length; t !== n; )
    i.splice(s, 0, t), t = t.parent;
  return i;
}
function oi(t, e) {
  if (t === e) return t;
  var n = t.ancestors(), i = e.ancestors(), s = null;
  for (t = n.pop(), e = i.pop(); t === e; )
    s = t, t = n.pop(), e = i.pop();
  return s;
}
function ai() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function li() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function ci() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function ui() {
  var t = this, e = [];
  return t.each(function(n) {
    n !== t && e.push({ source: n.parent, target: n });
  }), e;
}
function ye(t, e) {
  var n = new Yt(t), i = +t.value && (n.value = t.value), s, r = [n], a, u, d, p;
  for (e == null && (e = fi); s = r.pop(); )
    if (i && (s.value = +s.data.value), (u = e(s.data)) && (p = u.length))
      for (s.children = new Array(p), d = p - 1; d >= 0; --d)
        r.push(a = s.children[d] = new Yt(u[d])), a.parent = s, a.depth = s.depth + 1;
  return n.eachBefore(pi);
}
function hi() {
  return ye(this).eachBefore(di);
}
function fi(t) {
  return t.children;
}
function di(t) {
  t.data = t.data.data;
}
function pi(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function Yt(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
Yt.prototype = ye.prototype = {
  constructor: Yt,
  count: Jn,
  each: ti,
  eachAfter: ni,
  eachBefore: ei,
  sum: ii,
  sort: si,
  path: ri,
  ancestors: ai,
  descendants: li,
  leaves: ci,
  links: ui,
  copy: hi
};
const _i = "2.1.2", gi = {
  version: _i
}, { version: yi } = gi, mi = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function nn(t) {
  const e = Object.assign({}, mi, t);
  function n(u) {
    const d = e[u];
    return typeof d == "function" ? d : () => d;
  }
  function i(u) {
    const d = a(r(), u, (p) => p.children);
    return d.update(), d.data;
  }
  function s() {
    const u = n("nodeSize"), d = n("spacing");
    return class en extends ye.prototype.constructor {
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
          (_, g) => en.maxExtents(_, g.extents),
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
  function r() {
    const u = s(), d = n("nodeSize"), p = n("spacing");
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
        return sn(this), rn(this), this;
      }
    };
  }
  function a(u, d, p) {
    const _ = (g, w) => {
      const A = new u(g);
      Object.assign(A, {
        parent: w,
        depth: w === null ? 0 : w.depth + 1,
        height: 0,
        length: 1
      });
      const q = p(g) || [];
      return A.children = q.length === 0 ? null : q.map((X) => _(X, A)), A.children && Object.assign(A, A.children.reduce(
        (X, K) => ({
          height: Math.max(X.height, K.height + 1),
          length: X.length + K.length
        }),
        A
      )), A;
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
      return a(s(), u, p);
    },
    dump(u) {
      const d = n("nodeSize"), p = (_) => (g) => {
        const w = _ + "  ", A = _ + "    ", { x: q, y: X } = g, K = d(g), O = g.children || [], L = O.length === 0 ? " " : `,${w}children: [${A}${O.map(p(A)).join(A)}${w}],${_}`;
        return `{ size: [${K.join(", ")}],${w}x: ${q}, y: ${X}${L}},`;
      };
      return p(`
`)(u);
    }
  }), i;
}
nn.version = yi;
const sn = (t, e = 0) => (t.y = e, (t.children || []).reduce((n, i) => {
  const [s, r] = n;
  sn(i, t.y + t.ySize);
  const a = (s === 0 ? i.lExt : i.rExt).bottom;
  s !== 0 && vi(t, s, r);
  const u = Pi(a, s, r);
  return [s + 1, u];
}, [0, null]), bi(t), Ai(t), t), rn = (t, e, n) => {
  typeof e > "u" && (e = -t.relX - t.prelim, n = 0);
  const i = e + t.relX;
  return t.relX = i + t.prelim - n, t.prelim = 0, t.x = n + t.relX, (t.children || []).forEach((s) => rn(s, i, t.x)), t;
}, bi = (t) => {
  (t.children || []).reduce((e, n) => {
    const [i, s] = e, r = i + n.shift, a = s + r + n.change;
    return n.relX += a, [r, a];
  }, [0, 0]);
}, vi = (t, e, n) => {
  const i = t.children[e - 1], s = t.children[e];
  let r = i, a = i.relX, u = s, d = s.relX, p = !0;
  for (; r && u; ) {
    r.bottom > n.lowY && (n = n.next);
    const _ = a + r.prelim - (d + u.prelim) + r.xSize / 2 + u.xSize / 2 + r.spacing(u);
    (_ > 0 || _ < 0 && p) && (d += _, xi(s, _), ki(t, e, n.index, _)), p = !1;
    const g = r.bottom, w = u.bottom;
    g <= w && (r = Ii(r), r && (a += r.relX)), g >= w && (u = wi(u), u && (d += u.relX));
  }
  !r && u ? Si(t, e, u, d) : r && !u && Ei(t, e, r, a);
}, xi = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, ki = (t, e, n, i) => {
  const s = t.children[e], r = e - n;
  if (r > 1) {
    const a = i / r;
    t.children[n + 1].shift += a, s.shift -= a, s.change -= i - a;
  }
}, wi = (t) => t.hasChildren ? t.firstChild : t.lThr, Ii = (t) => t.hasChildren ? t.lastChild : t.rThr, Si = (t, e, n, i) => {
  const s = t.firstChild, r = s.lExt, a = t.children[e];
  r.lThr = n;
  const u = i - n.relX - s.lExtRelX;
  r.relX += u, r.prelim -= u, s.lExt = a.lExt, s.lExtRelX = a.lExtRelX;
}, Ei = (t, e, n, i) => {
  const s = t.children[e], r = s.rExt, a = t.children[e - 1];
  r.rThr = n;
  const u = i - n.relX - s.rExtRelX;
  r.relX += u, r.prelim -= u, s.rExt = a.rExt, s.rExtRelX = a.rExtRelX;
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
}, Pi = (t, e, n) => {
  for (; n !== null && t >= n.lowY; )
    n = n.next;
  return {
    lowY: t,
    index: e,
    next: n
  };
}, $t = Math.PI, he = 2 * $t, dt = 1e-6, $i = he - dt;
function on(t) {
  this._ += t[0];
  for (let e = 1, n = t.length; e < n; ++e)
    this._ += arguments[e] + t[e];
}
function Mi(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return on;
  const n = 10 ** e;
  return function(i) {
    this._ += i[0];
    for (let s = 1, r = i.length; s < r; ++s)
      this._ += Math.round(arguments[s] * n) / n + i[s];
  };
}
function an(t, e, n, i) {
  return t === n && e === i;
}
function Ci(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return an;
  const n = 10 ** e, i = function(s) {
    return Math.round(s * n);
  };
  return function(s, r, a, u) {
    return i(s) === i(a) && i(r) === i(u);
  };
}
class Ti {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? on : Mi(e), this._equal = e == null ? an : Ci(e);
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
  quadraticCurveTo(e, n, i, s) {
    this._append`Q${+e},${+n},${this._x1 = +i},${this._y1 = +s}`;
  }
  bezierCurveTo(e, n, i, s, r, a) {
    this._append`C${+e},${+n},${+i},${+s},${this._x1 = +r},${this._y1 = +a}`;
  }
  arcTo(e, n, i, s, r) {
    if (e = +e, n = +n, i = +i, s = +s, r = +r, r < 0) throw new Error(`negative radius: ${r}`);
    let a = this._x1, u = this._y1, d = i - e, p = s - n, _ = a - e, g = u - n, w = _ * _ + g * g;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = n}`;
    else if (w > dt) if (!(Math.abs(g * d - p * _) > dt) || !r)
      this._append`L${this._x1 = e},${this._y1 = n}`;
    else {
      let A = i - a, q = s - u, X = d * d + p * p, K = A * A + q * q, O = Math.sqrt(X), L = Math.sqrt(w), gt = r * Math.tan(($t - Math.acos((X + w - K) / (2 * O * L))) / 2), tt = gt / L, kt = gt / O;
      Math.abs(tt - 1) > dt && this._append`L${e + tt * _},${n + tt * g}`, this._append`A${r},${r},0,0,${+(g * A > _ * q)},${this._x1 = e + kt * d},${this._y1 = n + kt * p}`;
    }
  }
  arc(e, n, i, s, r, a) {
    if (e = +e, n = +n, i = +i, a = !!a, i < 0) throw new Error(`negative radius: ${i}`);
    let u = i * Math.cos(s), d = i * Math.sin(s), p = e + u, _ = n + d, g = 1 ^ a, w = a ? s - r : r - s;
    if (this._x1 === null ? this._append`M${p},${_}` : (Math.abs(this._x1 - p) > dt || Math.abs(this._y1 - _) > dt) && this._append`L${p},${_}`, !!i) {
      if (w < 0 && (w = w % he + he), w > $i)
        this._append`A${i},${i},0,1,${g},${e - u},${n - d}A${i},${i},0,1,${g},${this._x1 = p},${this._y1 = _}`;
      else if (w > dt) {
        const A = e + i * Math.cos(r), q = n + i * Math.sin(r);
        if (w >= $t && this._equal(p, _, A, q)) {
          w /= 2;
          let X = s + w;
          this._append`A${i},${i},0,${+(w >= $t)},${g},${e + i * Math.cos(X)},${n + i * Math.sin(X)}`;
        }
        this._append`A${i},${i},0,${+(w >= $t)},${g},${this._x1 = A},${this._y1 = q}`;
      }
    }
  }
  rect(e, n, i, s) {
    this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +n}h${i = +i}v${+s}h${-i}Z`;
  }
  toString() {
    return this._;
  }
}
function Fe(t) {
  return function() {
    return t;
  };
}
const Ge = 1e-12;
function qi(t) {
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
  }, () => new Ti(e);
}
var Oi = Array.prototype.slice;
function Ni(t) {
  return t[0];
}
function ji(t) {
  return t[1];
}
class Bi {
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
function Ri(t) {
  return new Bi(t, !0);
}
function zi(t) {
  return t.source;
}
function Ui(t) {
  return t.target;
}
function Xi(t) {
  let e = zi, n = Ui, i = Ni, s = ji, r = null, a = null, u = qi(d);
  function d() {
    let p;
    const _ = Oi.call(arguments), g = e.apply(this, _), w = n.apply(this, _);
    if (r == null && (a = t(p = u())), a.lineStart(), _[0] = g, a.point(+i.apply(this, _), +s.apply(this, _)), _[0] = w, a.point(+i.apply(this, _), +s.apply(this, _)), a.lineEnd(), p) return a = null, p + "" || null;
  }
  return d.source = function(p) {
    return arguments.length ? (e = p, d) : e;
  }, d.target = function(p) {
    return arguments.length ? (n = p, d) : n;
  }, d.x = function(p) {
    return arguments.length ? (i = typeof p == "function" ? p : Fe(+p), d) : i;
  }, d.y = function(p) {
    return arguments.length ? (s = typeof p == "function" ? p : Fe(+p), d) : s;
  }, d.context = function(p) {
    return arguments.length ? (p == null ? r = a = null : a = t(r = p), d) : r;
  }, d;
}
function Li() {
  return Xi(Ri);
}
function Kt() {
}
function Ye(t, e, n) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + n) / 6
  );
}
function me(t) {
  this._context = t;
}
me.prototype = {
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
        Ye(this, this._x1, this._y1);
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
        Ye(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function ln(t, e) {
  this._basis = new me(t), this._beta = e;
}
ln.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var t = this._x, e = this._y, n = t.length - 1;
    if (n > 0)
      for (var i = t[0], s = e[0], r = t[n] - i, a = e[n] - s, u = -1, d; ++u <= n; )
        d = u / n, this._basis.point(
          this._beta * t[u] + (1 - this._beta) * (i + d * r),
          this._beta * e[u] + (1 - this._beta) * (s + d * a)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(t, e) {
    this._x.push(+t), this._y.push(+e);
  }
};
(function t(e) {
  function n(i) {
    return e === 1 ? new me(i) : new ln(i, e);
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
function ve(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ve.prototype = {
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
    return new ve(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function xe(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
xe.prototype = {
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
    return new xe(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function ke(t, e, n) {
  var i = t._x1, s = t._y1, r = t._x2, a = t._y2;
  if (t._l01_a > Ge) {
    var u = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, d = 3 * t._l01_a * (t._l01_a + t._l12_a);
    i = (i * u - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / d, s = (s * u - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / d;
  }
  if (t._l23_a > Ge) {
    var p = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, _ = 3 * t._l23_a * (t._l23_a + t._l12_a);
    r = (r * p + t._x1 * t._l23_2a - e * t._l12_2a) / _, a = (a * p + t._y1 * t._l23_2a - n * t._l12_2a) / _;
  }
  t._context.bezierCurveTo(i, s, r, a, t._x2, t._y2);
}
function cn(t, e) {
  this._context = t, this._alpha = e;
}
cn.prototype = {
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
        ke(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new cn(i, e) : new be(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function un(t, e) {
  this._context = t, this._alpha = e;
}
un.prototype = {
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
        ke(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new un(i, e) : new ve(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function hn(t, e) {
  this._context = t, this._alpha = e;
}
hn.prototype = {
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
        ke(this, t, e);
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
function Ke(t) {
  return t < 0 ? -1 : 1;
}
function Ve(t, e, n) {
  var i = t._x1 - t._x0, s = e - t._x1, r = (t._y1 - t._y0) / (i || s < 0 && -0), a = (n - t._y1) / (s || i < 0 && -0), u = (r * s + a * i) / (i + s);
  return (Ke(r) + Ke(a)) * Math.min(Math.abs(r), Math.abs(a), 0.5 * Math.abs(u)) || 0;
}
function Ze(t, e) {
  var n = t._x1 - t._x0;
  return n ? (3 * (t._y1 - t._y0) / n - e) / 2 : e;
}
function re(t, e, n) {
  var i = t._x0, s = t._y0, r = t._x1, a = t._y1, u = (r - i) / 3;
  t._context.bezierCurveTo(i + u, s + u * e, r - u, a - u * n, r, a);
}
function fe(t) {
  this._context = t;
}
fe.prototype = {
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
        re(this, this._t0, Ze(this, this._t0));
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
          this._point = 3, re(this, Ze(this, n = Ve(this, t, e)), n);
          break;
        default:
          re(this, this._t0, n = Ve(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = n;
    }
  }
};
Object.create(fe.prototype).point = function(t, e) {
  fe.prototype.point.call(this, e, t);
};
const fn = /!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/, dn = /\$\$([^$]+?)\$\$/, pn = /(?<![$\\])\$([^$\n]+?)\$(?!\$)/, _n = /\\begin\{equation\}([\s\S]*?)\\end\{equation\}/m;
function Di(t) {
  const e = fn.exec(t);
  if (!e) return { url: null, stripped: t };
  let n = e[2];
  const i = n.toLowerCase();
  if (!/\.(png|jpe?g|webp)(\?.*)?$/.test(i)) return { url: null, stripped: t };
  if (n.indexOf("../assets/") === 0) n = "asset:" + n.substring(10);
  else if (n.indexOf("assets/") === 0) n = "asset:" + n.substring(7);
  else if (n.indexOf("https://") !== 0 && n.indexOf("http://") !== 0) return { url: null, stripped: t };
  return { url: n, stripped: t.replace(e[0], "") };
}
function Hi(t) {
  const e = _n.exec(t);
  if (e)
    return { tex: e[1].trim(), stripped: t.replace(e[0], ""), display: !0 };
  const n = dn.exec(t);
  if (n)
    return { tex: n[1].trim(), stripped: t.replace(n[0], ""), display: !0 };
  const i = pn.exec(t);
  return i ? { tex: i[1].trim(), stripped: t.replace(i[0], ""), display: !1 } : { tex: null, stripped: t, display: !1 };
}
function Wi(t) {
  const e = t, n = e[":logseq.property.node/display-type"] ?? e.displayType;
  return typeof n == "string" ? n : null;
}
const Qe = [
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
], Fi = [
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
], bt = [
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
], Gi = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function Yi(t) {
  const e = [...t.matchAll(Gi)];
  if (e.length === 0) return t;
  let n = t;
  for (const i of e)
    try {
      const s = await x.Editor.getBlock(i[1]), r = s?.content ? we(s.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(r);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function we(t) {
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
  for (const [i, s] of n)
    e = e.replace(i, (r, a) => s + String(a).trim());
  return e.startsWith("> ") && (e = e.replace(/^> /, "💬 ")), e = e.replace(/(?<!`)\{\{renderer.*?\}\}(?!`)/g, "✨ Renderer"), e = e.replace(/(?<!`)\{\{cloze\s+(.*?)\s*\}\}(?!`)/g, "$1"), e = e.replace(/\\begin\{equation\}/gm, "$$$$"), e = e.replace(/\\end\{equation\}/gm, "$$$$"), e = e.replace(/\[#[ABC]\]\s*/g, ""), e = e.replace(/^\s*[-*+]\s+/gm, ""), e = e.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2"), e = e.replace(/\[\[([^\]]*)\]\]/g, "$1"), e = e.replace(/\(\(([^)]*)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\(\([^)]*\)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\[\[[^]]*\]\]\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"), e = e.replace(/(\*\*|__)(.*?)\1/g, "$2"), e = e.replace(/(\*|_)(.*?)\1/g, "$2"), e = e.replace(/~~(.*?)~~/g, "$1"), e = e.replace(/==(.*?)==/g, "$1"), e = e.replace(/`([^`]*)`/g, "$1"), e.trim();
}
function Ki(t) {
  const e = t.content ?? "", n = t.properties;
  if (n) {
    for (const r of Object.keys(n))
      if (r.toLowerCase().indexOf("markmapdisplay") !== -1 && n[r] === "hidden")
        return !1;
  }
  if (e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const i = we(e).replace(/^[#\s]+/, "").trim(), s = Array.isArray(t.children) && t.children.length > 0;
  return i.length > 0 || s || fn.test(e) || dn.test(e) || pn.test(e) || _n.test(e);
}
async function de(t, e = "r") {
  if (!Ki(t)) return null;
  const n = await Yi(t.content ?? ""), i = Di(n), s = Hi(i.stripped), r = Wi(t) === "math" && i.stripped.trim() ? { tex: i.stripped.trim(), stripped: "", display: !0 } : s, a = we(r.stripped).replace(/^[#\s]+/, "").trim(), u = t.collapsed === !0, d = [];
  if (!u && Array.isArray(t.children))
    for (let p = 0; p < t.children.length; p++) {
      const _ = await de(t.children[p], `${e}.${p}`);
      _ && d.push(_);
    }
  return !a && !i.url && !r.tex && d.length === 0 ? null : {
    title: a || " ",
    imageUrl: i.url,
    mathTex: r.tex,
    mathDisplay: r.display,
    uuid: t.uuid ?? null,
    /* uuid keys are stable across relayout; anonymous nodes fall back to
       their tree path, stable as long as the structure is */
    key: t.uuid ?? `anon-${e}`,
    children: d
  };
}
function Vi(t, e, n) {
  return { width: Math.min(320, Math.max(40, t.length * 8 + 18, e ? 116 : 0, n ? 90 : 0)), height: 32 + (e ? 108 : 0) + (n ? 34 : 0) };
}
function Zi(t, e) {
  const n = e[t.key];
  return n ? { width: n.width, height: n.height } : Vi(t.title, t.imageUrl, t.mathTex);
}
function gn(t, e, n, i) {
  const { width: s, height: r } = Zi(t, i);
  return {
    title: t.title,
    imageUrl: t.imageUrl,
    mathTex: t.mathTex,
    mathDisplay: t.mathDisplay,
    uuid: t.uuid,
    key: t.key,
    width: s,
    height: r,
    depth: e,
    branch: n,
    children: t.children.map(
      (a, u) => gn(a, e + 1, e === 0 ? u : n, i)
    )
  };
}
const oe = 12, Je = 60;
function Qi(t) {
  const e = nn({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (u) => [u.data.height + oe, u.data.width + Je],
    spacing: (u, d) => u.parent === d.parent ? 0 : Je / 2
  }), n = e.hierarchy(t);
  e(n);
  const i = [];
  let s = 1 / 0, r = -1 / 0, a = -1 / 0;
  return n.each((u) => {
    const d = u.y, p = u.x;
    i.push({ node: u.data, cx: d, cy: p }), s = Math.min(s, p - (u.data.height + oe) / 2), r = Math.max(r, p + (u.data.height + oe) / 2), a = Math.max(a, d + u.data.width);
  }), { nodes: i, width: a, height: r - s };
}
const Ji = Li().x((t) => t[0]).y((t) => t[1]);
function ts(t, e, n, i) {
  const s = String(Ji({ source: [t, e], target: [n, i] })), r = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    s
  );
  if (!r) return [];
  const a = r.slice(1).map(Number);
  return [
    { type: "move", x: a[0] - t, y: a[1] - e },
    { type: "cubic", x1: a[2] - t, y1: a[3] - e, x2: a[4] - t, y2: a[5] - e, x: a[6] - t, y: a[7] - e }
  ];
}
x.ready(async () => {
  const t = x.state(null), e = x.state(!1), n = x.state({});
  await x.useSettingsSchema([
    {
      key: "markmapTheme",
      type: "string",
      default: "auto",
      title: "Mindmap background theme",
      description: "One of the 16 markmap background themes, or auto to follow Logseq"
    }
  ]);
  const i = x.state("light-gray"), s = x.state(!1), r = async () => {
    try {
      return (await x.App.getHostInfo()).preferences?.themeMode === "dark" ? "dark-gray" : "light-gray";
    } catch {
      return "light-gray";
    }
  }, a = async () => {
    s.value = !1, i.value = await r(), x.Settings.set("markmapTheme", "auto");
  }, u = (l) => {
    s.value = !0, i.value = l, x.Settings.set("markmapTheme", l);
  }, d = () => {
    u(bt[Math.floor(Math.random() * bt.length)].key);
  };
  x.Settings.get("markmapTheme").then(async (l) => {
    typeof l == "string" && bt.some((o) => o.key === l) ? (s.value = !0, i.value = l) : i.value = await r();
  }), x.App.onThemeModeChanged(() => {
    s.value || r().then((l) => {
      s.value || (i.value = l);
    });
  });
  const p = {}, _ = x.state(0), g = { offsetX: 0, offsetY: 0, scale: 1 }, w = x.state(0), A = x.state(null);
  let q = [], X = [], K = 0, O = 0, L = 0, gt = 0;
  const tt = x.state(!1), kt = x.state(!1), qt = x.state(!1), wt = x.state("auto"), Zt = ["#000000", "#ed153d", "#ed9a26", "#ede215", "#30bd20", "#2656bf", "#c24aed", "#bf6b26"], D = x.state(!1);
  let Ie = !0;
  try {
    k.canvas({ panEnabled: !0, children: [] });
  } catch {
    Ie = !1;
  }
  const Ot = x.state("stylus"), It = x.state(3), lt = x.state(5), rt = x.state("solid"), ct = x.state(null), H = x.state([]), yt = [], St = [];
  let mt = [], W = null, Qt = 0;
  const yn = (l) => {
    W && (Qt += 1, !(Qt < 6) && (Qt = 0, H.value = [...H.value]));
  }, Se = (l, o = 0) => {
    let f = o;
    for (const y of l.children)
      f = Math.max(f, Se(y, o + 1));
    return f;
  }, mn = () => {
    A.value = null, q = [], X = [], K = 0;
    const l = t.value;
    gt = l ? Se(l) : 0, L = gt, O = L;
  }, ut = (l) => {
    t.value = l, mn();
  }, Et = (l, o, f = []) => ({
    title: l,
    imageUrl: null,
    mathTex: null,
    mathDisplay: !1,
    uuid: null,
    key: o,
    children: f
  }), bn = async () => {
    let l = await x.Editor.getCurrentPage();
    const o = l?.page;
    return l && o?.id != null && (l = await x.Editor.getPage(o.id)), l;
  }, vn = (l) => String(l?.originalName ?? l?.name ?? "page");
  async function Jt() {
    e.value = !0;
    try {
      if (wt.value === "auto") {
        const f = await x.Editor.getCurrentBlock();
        if (f?.uuid) {
          const y = await x.Editor.getBlockTree(f.uuid);
          ut(y ? await de(y) : null), e.value = !1;
          return;
        }
      }
      const l = await bn(), o = vn(l);
      if (wt.value === "namespace") {
        const f = o.split("/")[0], y = await x.Editor.getAllPages(), v = [], S = (I, E) => {
          let P = v, N = f;
          for (const B of I) {
            N = `${N}/${B}`;
            let T = P.find((j) => j.title === B);
            if (T || (T = Et(B, `ns-${N}`), P.push(T)), N === E) {
              const j = (y ?? []).find((F) => String(F.originalName ?? F.name ?? "") === E);
              j?.uuid && (T.uuid = String(j.uuid));
            }
            P = T.children;
          }
        };
        for (const I of y ?? []) {
          const E = String(I.originalName ?? I.name ?? "");
          E.indexOf(`${f}/`) === 0 && S(E.substring(f.length + 1).split("/"), E);
        }
        ut(Et(f, `ns-${f}`, v));
      } else if (wt.value === "reference") {
        const f = String(l?.uuid ?? l?.name ?? o), v = (await x.Editor.getPageLinkedReferences(f) ?? []).map(([S], I) => ({ ...Et(String(S.originalName ?? S.name ?? "reference"), `ref-${String(S.uuid ?? I)}`), uuid: S.uuid ? String(S.uuid) : null }));
        ut(Et(o, `ref-root-${o}`, v));
      } else {
        const f = wt.value === "page" && l?.name ? await x.Editor.getPageBlocksTree(String(l.name)) : await x.Editor.getCurrentPageBlocksTree(), y = [];
        for (const v of f ?? []) {
          const S = await de(v);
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
  await x.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    Nt
  ), await x.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    Nt
  ), await x.App.registerCommandPalette(
    { key: "mark-map-palette", label: "Markmap: open mindmap mode" },
    Nt
  ), await x.Commands.registerEditorCommand(
    { key: "markmap", label: "Markmap: open mindmap mode" },
    () => (Nt(), [])
  ), x.App.onGraphChanged(() => Jt());
  const At = (l, o) => {
    if (l.key === o) return l;
    for (const f of l.children) {
      const y = At(f, o);
      if (y) return y;
    }
    return null;
  }, Pt = () => {
    const l = t.value;
    if (!l) return null;
    const o = A.value;
    return o ? At(l, o) : l;
  }, Ee = (l, o) => {
    o(l);
    for (const f of l.children) Ee(f, o);
  }, Ae = (l, o) => {
    Ee(l, (f) => {
      delete o[f.key];
    });
  }, jt = (l) => {
    const o = { ...n.value };
    Ae(l, o), n.value = o;
  }, Bt = (l) => {
    g.scale = Math.min(4, Math.max(0.2, g.scale * l)), w.value += 1;
  }, Rt = 720, zt = 480;
  let et = { width: 400, height: 200 };
  const Pe = () => Math.min(
    2,
    Math.max(0.2, Math.min(Rt / et.width, zt / et.height))
  ), Ut = () => {
    const l = Pe();
    g.scale = l, g.offsetX = Math.max(8, (Rt - et.width * l) / 2), g.offsetY = Math.max(8, (zt - et.height * l) / 2), w.value += 1;
  }, $e = (l) => {
    const o = Pe(), f = et.width >= et.height;
    g.scale = o, f ? (g.offsetX = l === "start" ? 8 : Math.max(8, Rt - et.width * o - 8), g.offsetY = Math.max(8, (zt - et.height * o) / 2)) : (g.offsetX = Math.max(8, (Rt - et.width * o) / 2), g.offsetY = l === "start" ? 8 : Math.max(8, zt - et.height * o - 8)), w.value += 1;
  }, Xt = (l) => {
    const o = Pt();
    if (!o) return;
    const f = { ...n.value };
    Ae(o, f);
    const y = (v, S) => {
      S >= l && v.children.length > 0 && (f[v.key] = !0);
      for (const I of v.children) y(I, S + 1);
    };
    y(o, 0), n.value = f;
  }, xn = (l) => {
    O = Math.max(0, l), Xt(O);
  }, kn = () => {
    const l = Pt();
    if (!l) return;
    const o = { ...n.value }, f = (y) => {
      if (o[y.key] === !0 && y.children.length > 0)
        return delete o[y.key], !0;
      for (const v of y.children)
        if (f(v)) return !0;
      return !1;
    };
    f(l) && (n.value = o);
  }, wn = () => {
    const l = Pt();
    if (!l) return;
    const o = { ...n.value }, f = (y) => {
      for (let v = y.children.length - 1; v >= 0; v--)
        if (f(y.children[v])) return !0;
      return y.children.length > 0 && o[y.key] !== !0 ? (o[y.key] = !0, !0) : !1;
    };
    f(l) && (n.value = o);
  }, In = () => {
    const l = Pt();
    if (!l || l.children.length === 0) return;
    q.push(l.key), X.push(K), K = 0;
    const o = l.children[K];
    A.value = o.key, jt(o), L = Math.max(0, L - 1), O = L;
  }, Sn = () => {
    if (q.length === 0 || !t.value) return;
    const l = q.pop();
    K = X.pop() ?? 0;
    const o = At(t.value, l);
    o && (A.value = o.key, jt(o), L += 1, O = L);
  }, Me = (l) => {
    const o = t.value, f = q[q.length - 1];
    if (!o || !f) return;
    const y = At(o, f), v = y?.children[K + l];
    !y || !v || (K += l, A.value = v.key);
  }, En = () => {
    const l = t.value;
    l && (A.value = null, q = [], X = [], K = 0, jt(l), L = gt, O = L);
  }, Ce = (l) => {
    const o = l.points;
    if (o.length < 2) return [];
    const [f, y] = o[0], [v, S] = o[o.length - 1], I = (R, Z) => [R - f, Z - y];
    if (l.mode === "draw" || l.mode === "stylus") return o.map(([R, Z]) => I(R, Z));
    const [E, P] = I(v, S);
    if (l.mode === "line" || l.mode === "arrow") return [[0, 0], [E, P]];
    if (l.mode === "rectangle") return [[0, 0], [E, 0], [E, P], [0, P], [0, 0]];
    const N = [], B = E / 2, T = P / 2, j = Math.abs(E) / 2, F = Math.abs(P) / 2, V = 32;
    for (let R = 0; R <= V; R++) {
      const Z = R / V * Math.PI * 2;
      N.push([B + j * Math.cos(Z), T + F * Math.sin(Z)]);
    }
    return N;
  }, An = (l, o) => {
    if (l.length < 2) return [];
    if (o === "solid") {
      const S = [{ type: "move", x: l[0][0], y: l[0][1] }];
      for (let I = 1; I < l.length; I++) S.push({ type: "line", x: l[I][0], y: l[I][1] });
      return S;
    }
    const f = o === "dashed" ? 4 : 1, y = o === "dashed" ? 4 : 7, v = [];
    for (let S = 1; S < l.length; S++) {
      const [I, E] = l[S - 1], [P, N] = l[S], B = Math.hypot(P - I, N - E);
      if (B < 1e-3) continue;
      let T = 0, j = !0;
      for (; T < B; ) {
        const F = Math.min(B - T, j ? f : y), V = T / B, R = (T + F) / B;
        j && (v.push({
          type: "move",
          x: I + (P - I) * V,
          y: E + (N - E) * V
        }), v.push({
          type: "line",
          x: I + (P - I) * R,
          y: E + (N - E) * R
        })), T += F, j = !j;
      }
    }
    return v;
  }, Pn = (l) => {
    if (l.points.length < 2 || l.mode === "eraser") return [];
    const f = Ce(l), y = An(f, l.lineStyle);
    if (l.mode === "arrow" && f.length >= 2) {
      const [v, S] = f[f.length - 1], I = Math.hypot(v, S) || 1, E = v / I, P = S / I, N = Math.min(14, I / 2) + l.width;
      for (const B of [1, -1]) {
        const T = 30 * Math.PI / 180 * B, j = E * Math.cos(T) - P * Math.sin(T), F = E * Math.sin(T) + P * Math.cos(T);
        y.push({ type: "move", x: v, y: S }), y.push({ type: "line", x: v - j * N, y: S - F * N });
      }
    }
    return y;
  }, $n = (l, o, f, y, v, S, I, E) => {
    const P = (F, V, R, Z, Lt, Dt) => (R - F) * (Dt - V) - (Z - V) * (Lt - F), N = P(l, o, f, y, v, S), B = P(l, o, f, y, I, E), T = P(v, S, I, E, l, o), j = P(v, S, I, E, f, y);
    return N * B < 0 && T * j < 0;
  }, Mn = (l, o, f, y, v) => {
    if (l.points.length < 2) return !1;
    const [S, I] = l.points[0], E = Ce(l);
    for (let P = 1; P < E.length; P++) {
      const N = S + E[P - 1][0], B = I + E[P - 1][1], T = S + E[P][0], j = I + E[P][1];
      if ($n(o, f, y, v, N, B, T, j)) return !0;
    }
    return !1;
  }, Te = () => {
    const l = yt.pop();
    if (l) {
      if (l.kind === "add") {
        const o = [...H.value], f = o.lastIndexOf(l.stroke);
        f >= 0 && (o.splice(f, 1), H.value = o);
      } else {
        const o = [...H.value];
        for (const f of [...l.entries].sort((y, v) => y.index - v.index))
          o.splice(Math.min(f.index, o.length), 0, f.stroke);
        H.value = o;
      }
      St.push(l);
    }
  }, qe = () => {
    const l = St.pop();
    if (l) {
      if (l.kind === "add")
        H.value = [...H.value, l.stroke];
      else {
        const o = [...H.value];
        for (const f of l.entries) {
          const y = o.indexOf(f.stroke);
          y >= 0 && o.splice(y, 1);
        }
        H.value = o;
      }
      yt.push(l);
    }
  }, Oe = () => {
    H.value = [], yt.length = 0, St.length = 0, mt = [];
  }, Cn = (l) => {
    if (!D.value) return;
    const o = l;
    if (!(!o || typeof o.x != "number" || typeof o.y != "number"))
      if (o.type === "down")
        W = {
          mode: Ot.value,
          color: Zt[It.value % Zt.length],
          width: lt.value,
          lineStyle: rt.value,
          points: [[o.x, o.y]]
        }, mt = [], St.length = 0;
      else if (o.type === "move" && W)
        if (W.mode === "eraser") {
          const [f, y] = W.points[W.points.length - 1], v = [...H.value];
          let S = !1;
          for (let I = v.length - 1; I >= 0; I--) {
            const E = v[I];
            Mn(E, f, y, o.x, o.y) && (mt.push({ index: I, stroke: E }), v.splice(I, 1), S = !0);
          }
          S && (H.value = v), W.points.push([o.x, o.y]);
        } else
          W.points.push([o.x, o.y]), yn();
      else (o.type === "up" || o.type === "cancel") && W && (W.mode === "eraser" ? mt.length > 0 && (yt.push({ kind: "erase", entries: mt }), mt = []) : (W.points.push([o.x, o.y]), H.value = [...H.value, W], yt.push({ kind: "add", stroke: W })), W = null);
  };
  x.UI.onKey((l) => {
    const o = l.key, f = l.ctrl || l.meta;
    if (f && o === "p") {
      D.value = !D.value;
      return;
    }
    if (D.value && f && !l.alt && o >= "1" && o <= "8" && o.length === 1) {
      It.value = Number(o) - 1;
      return;
    }
    if (D.value && f && o === "z") {
      l.shift ? qe() : Te();
      return;
    }
    if (D.value && f && l.alt && o >= "1" && o <= "3") {
      rt.value = o === "1" ? "solid" : o === "2" ? "dashed" : "dotted";
      return;
    }
    if (D.value && f && !l.alt && o === "9") {
      ct.value = "white";
      return;
    }
    if (D.value && f && !l.alt && o === "0") {
      ct.value = "black";
      return;
    }
    const y = o === "?" || l.shift && o === "/";
    if (f && o === "b") {
      a();
      return;
    }
    if (f && (o === "[" || l.code === "BracketLeft")) {
      x.App.navigateBack();
      return;
    }
    if (f && (o === "]" || l.code === "BracketRight")) {
      x.App.navigateForward();
      return;
    }
    if (D.value && l.alt && !f && (o === "=" || o === "+")) {
      lt.value = Math.min(10, lt.value + 0.5);
      return;
    }
    if (D.value && l.alt && !f && o === "-") {
      lt.value = Math.max(1, lt.value - 0.5);
      return;
    }
    if (!(f || l.alt) && !(tt.value && !y && o !== "q" && o !== "Escape" && o !== "." && o !== ",")) {
      if (D.value) {
        const v = {
          s: "stylus",
          d: "draw",
          f: "line",
          t: "ellipse",
          r: "rectangle",
          a: "arrow",
          e: "eraser"
        };
        if (o === "c") {
          Oe();
          return;
        }
        if (v[o]) {
          Ot.value = v[o];
          return;
        }
      }
      if (y)
        tt.value = !tt.value;
      else if (o === "q")
        x.UI.setPopupVisible("main", !1);
      else if (o !== "Escape") if (o === "`")
        d();
      else if (o === "-")
        Bt(0.8);
      else if (o === "=")
        Bt(1.25);
      else if (o === " ")
        l.shift ? $e("start") : Ut();
      else if (o === "G" && l.shift)
        $e("end");
      else if (o === "0")
        O = 0, Xt(0);
      else if (o >= "1" && o <= "5" && o.length === 1)
        xn(Number(o));
      else if (o === "9") {
        const v = Pt();
        v && jt(v), O = L;
      } else o === "h" && !l.shift ? (O > 0 && (O -= 1), Xt(O)) : o === "l" && !l.shift ? (O < L && (O += 1), Xt(O)) : o === "j" && !l.shift ? kn() : o === "k" && !l.shift ? wn() : o === "p" ? Me(-1) : o === "n" ? Me(1) : o === "b" ? Sn() : o === "." ? In() : o === "," ? En() : o === "ArrowLeft" || o === "H" && l.shift ? (g.offsetX += 100, w.value += 1) : o === "ArrowRight" || o === "L" && l.shift ? (g.offsetX -= 100, w.value += 1) : o === "ArrowUp" || o === "K" && l.shift ? (g.offsetY += 100, w.value += 1) : (o === "ArrowDown" || o === "J" && l.shift) && (g.offsetY -= 100, w.value += 1);
    }
  }), await x.UI.popup({ key: "main", title: "Markmap", width: 1, height: 1, chrome: "frameless" }, () => {
    const l = t.value;
    if (!l)
      return k.column({ gap: 8, padding: 12 }, [
        k.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    w.value;
    const o = bt.find((h) => h.key === i.value) ?? bt[0], f = n.value, y = A.value ? At(l, A.value) ?? l : l, v = /* @__PURE__ */ new Map(), S = (h) => {
      v.set(h.key, h.children.length);
      for (const b of h.children) S(b);
    };
    S(y);
    const I = (h) => ({
      ...h,
      children: f[h.key] ? [] : h.children.map(I)
    });
    _.value;
    const E = gn(I(y), 0, 0, p), { nodes: P, width: N, height: B } = Qi(E);
    et = { width: Math.max(80, N), height: Math.max(60, B) };
    const T = /* @__PURE__ */ new Map(), j = /* @__PURE__ */ new Map();
    for (const h of P) {
      T.set(h.node, h);
      for (const b of h.node.children)
        P.find((Q) => Q.node === b) && j.set(b, h);
    }
    let F = 1 / 0;
    for (const h of P) F = Math.min(F, h.cy - h.node.height / 2);
    const V = -F + 8, R = 8, Z = [];
    for (const h of P) {
      const b = Qe[h.node.branch % Qe.length];
      h.cx + R, h.cy + V;
      const U = j.get(h.node);
      if (U) {
        const Y = U.cx + R + U.node.width, nt = U.cy + V, ft = h.cx + R, ee = h.cy + V, je = ts(Y, nt, ft, ee);
        je.length > 0 && Z.push(
          k.path({
            key: `edge-${h.cx}-${h.cy}`,
            x: Y,
            y: nt,
            commands: je,
            stroke: b,
            strokeWidth: 1.5
          })
        );
      }
      if (Z.push(
        k.path({
          key: `underline-${h.node.key}`,
          x: h.cx + R - 1,
          y: h.cy + V + h.node.height / 2 - 2,
          commands: [
            { type: "move", x: 0, y: 0 },
            { type: "line", x: h.node.width + 3, y: 0 }
          ],
          stroke: b,
          strokeWidth: 1.5
        })
      ), Z.push(
        k.positioned({
          key: `node-${h.node.key}`,
          x: h.cx + R,
          y: h.cy + V - h.node.height / 2,
          measure: !0,
          child: k.button({
            label: h.node.title,
            variant: "ghost",
            children: [k.column({
              gap: 4,
              padding: 0,
              children: [
                k.text({
                  content: h.node.title,
                  color: o.fg,
                  size: 16,
                  weight: 300,
                  lineHeight: 20
                }),
                ...h.node.imageUrl ? [k.image({
                  url: h.node.imageUrl,
                  alt: h.node.title,
                  maxWidth: 100,
                  maxHeight: 100,
                  minWidth: 50,
                  minHeight: 50
                })] : [],
                ...h.node.mathTex ? [k.math({ tex: h.node.mathTex, display: h.node.mathDisplay, color: o.fg, fontSize: 16 })] : []
              ]
            })],
            onPress: () => {
              h.node.uuid && x.App.navigate({ kind: "block", uuid: h.node.uuid });
            }
          })
        })
      ), (v.get(h.node.key) || 0) > 0) {
        const Y = h.node.key, nt = f[Y] === !0;
        Z.push(
          k.positioned({
            key: `toggle-${Y}`,
            x: h.cx + R + h.node.width + 2,
            y: h.cy + V - 9,
            child: k.button({
              label: "",
              variant: "ghost",
              children: [k.circle({
                diameter: 12,
                fill: nt ? b : "#ffffff",
                stroke: b,
                strokeWidth: 1.5
              })],
              onPress: () => {
                n.value = { ...n.value, [Y]: !nt };
              }
            })
          })
        );
      }
    }
    const Lt = H.value, Dt = W ? [...Lt, W] : Lt;
    for (let h = 0; h < Dt.length; h++) {
      const b = Dt[h], U = Pn(b);
      U.length === 0 || b.points.length === 0 || Z.push(
        k.path({
          key: `pen-${h}-${b.points.length}`,
          x: b.points[0][0],
          y: b.points[0][1],
          commands: U,
          stroke: b.color,
          strokeWidth: b.width
        })
      );
    }
    const G = (h, b, U = o.fg, Q = 14) => k.button({
      label: "",
      variant: "ghost",
      children: [k.text({ content: h, color: U, size: Q })],
      onPress: b
    }), Tn = k.column({ gap: 2, padding: 8 }, [
      G("+", () => Bt(1.25), o.fg, 18),
      G("−", () => Bt(1 / 1.25), o.fg, 18),
      G("⤢", () => Ut(), o.fg, 16)
    ]), qn = k.hoverable({
      opacity: kt.value ? 1 : 0,
      child: k.column({ gap: 8, padding: 8 }, [
        G("⟳", () => d(), o.fg, 14),
        ...bt.map(
          (h) => k.button({
            label: "",
            variant: "ghost",
            children: [k.circle({ diameter: 16, fill: h.dot, stroke: h.fg, strokeWidth: 0.5 })],
            onPress: () => u(h.key)
          })
        ),
        G("⊗", () => void a(), o.fg, 14)
      ]),
      onHover: (h) => {
        const b = h;
        kt.value = b.hovered === !0;
      }
    }), On = (h) => () => {
      qt.value = !1, h();
    }, ot = (h, b) => k.button({
      label: "",
      variant: "ghost",
      children: [k.text({ content: h, color: o.fg, size: 13, lineHeight: 18 })],
      onPress: On(b)
    }), Nn = k.column({
      gap: 1,
      padding: 8,
      background: o.bg,
      borderColor: o.fg,
      borderWidth: 1,
      cornerRadius: 6,
      shadow: !0
    }, [
      k.text({ content: "Control Panel", color: o.fg, size: 13, weight: 600, lineHeight: 18 }),
      ot("Prev Page", () => void x.App.navigateBack()),
      ot("Next Page", () => void x.App.navigateForward()),
      ot("Page View", () => te("page")),
      ot("Namespace View", () => te("namespace")),
      ot("Reference View", () => te("reference")),
      ot("Pen", () => {
        D.value = !D.value;
      }),
      ot("Help", () => {
        tt.value = !tt.value;
      }),
      ot("Quit", () => void x.UI.setPopupVisible("main", !1))
    ]), jn = k.column({ gap: 4, padding: 8 }, [
      ...qt.value ? [Nn] : [],
      G("☰", () => {
        qt.value = !qt.value;
      }, o.fg, 16)
    ]), ht = (h, b) => G(h, () => {
      Ot.value = b;
    }, Ot.value === b ? "#ed153d" : o.fg, 14), Bn = k.row({ gap: 3, padding: 8, background: "#1f293755" }, [
      G("↩", Te, yt.length > 0 ? o.fg : "#777777", 14),
      G("↪", qe, St.length > 0 ? o.fg : "#777777", 14),
      G("⌫", Oe, o.fg, 14),
      ht("↗", "arrow"),
      ht("✍", "stylus"),
      ht("✏", "draw"),
      ht("╱", "line"),
      ht("▭", "rectangle"),
      ht("◯", "ellipse"),
      ht("✘", "eraser"),
      ...Zt.map(
        (h, b) => k.button({
          label: "",
          variant: "ghost",
          children: [k.circle({
            diameter: b === It.value ? 14 : 11,
            fill: h,
            stroke: b === It.value ? o.fg : h,
            strokeWidth: 1
          })],
          onPress: () => {
            It.value = b;
          }
        })
      ),
      G("W", () => {
        ct.value = "white";
      }, ct.value === "white" ? "#ed153d" : o.fg, 12),
      G("B", () => {
        ct.value = "black";
      }, ct.value === "black" ? "#ed153d" : o.fg, 12),
      k.slider({
        value: (lt.value - 1) / 9,
        label: "width",
        onChange: (h) => {
          const b = h;
          typeof b.value == "number" && (lt.value = Math.max(1, Math.min(10, Math.round((1 + b.value * 9) * 2) / 2)));
        }
      }),
      G("—", () => {
        rt.value = "solid";
      }, rt.value === "solid" ? "#ed153d" : o.fg, 14),
      G("╌", () => {
        rt.value = "dashed";
      }, rt.value === "dashed" ? "#ed153d" : o.fg, 14),
      G("…", () => {
        rt.value = "dotted";
      }, rt.value === "dotted" ? "#ed153d" : o.fg, 14),
      G("×", () => {
        D.value = !1;
      }, o.fg, 16)
    ]), Ne = {
      children: Z,
      background: ct.value ?? o.bg,
      offsetX: g.offsetX,
      offsetY: g.offsetY,
      scale: g.scale,
      onPointer: Cn,
      onWheel: (h) => {
        const b = h;
        if (!b || typeof b.deltaY != "number") return;
        const U = g.scale, Q = Math.min(4, Math.max(0.2, U * Math.exp(b.deltaY * 15e-4)));
        if (Math.abs(Q - U) < 1e-4) return;
        const Y = typeof b.x == "number" ? b.x : 0, nt = typeof b.y == "number" ? b.y : 0, ft = g.offsetX + Y * U, ee = g.offsetY + nt * U;
        g.scale = Q, g.offsetX = ft - Y * Q, g.offsetY = ee - nt * Q, w.value += 1;
      },
      onMeasure: (h) => {
        const b = h;
        if (!b || typeof b != "object" || !b.measurements) return;
        let U = !1;
        for (const Q of Object.keys(b.measurements)) {
          const Y = b.measurements[Q];
          if (!Y || typeof Y.width != "number") continue;
          const nt = Q.startsWith("node-") ? Q.slice(5) : Q, ft = p[nt];
          (!ft || Math.abs(ft.width - Y.width) > 0.5 || Math.abs(ft.height - Y.height) > 0.5) && (p[nt] = { width: Y.width, height: Y.height }, U = !0);
        }
        U && (_.value += 1);
      },
      onViewport: (h) => {
        const b = h;
        b && typeof b.offsetX == "number" && (g.offsetX = b.offsetX, g.offsetY = b.offsetY ?? g.offsetY, g.scale = b.scale ?? g.scale);
      }
    };
    Ie && (Ne.panEnabled = !D.value);
    const Rn = k.scroll(
      k.column({ gap: 6, padding: 12, background: o.bg }, [
        k.row({ gap: 8 }, [
          k.text({ content: "Key bindings", color: o.fg, size: 18 }),
          k.button({
            label: "Close help",
            variant: "ghost",
            children: [k.text({ content: "×", color: o.fg, size: 16 })],
            onPress: () => {
              tt.value = !1;
            }
          })
        ]),
        k.text({
          content: "Using shortcuts, you can fine-grained control the mindmap.",
          color: o.fg,
          size: 12
        }),
        ...Fi.map(
          ([h, b]) => k.row({ gap: 12 }, [
            k.text({ content: h, color: o.fg, size: 12 }),
            k.text({ content: b, color: o.fg, size: 12 })
          ])
        )
      ])
    );
    return tt.value ? Rn : k.overlay([
      k.scroll(k.canvas(Ne)),
      k.align({ alignment: "bottom-trailing", child: Tn }),
      k.align({ alignment: "leading", child: qn }),
      k.align({ alignment: "bottom-leading", child: jn }),
      ...D.value ? [k.align({ alignment: "bottom", child: Bn })] : []
    ]);
  });
});
export {
  es as run
};
