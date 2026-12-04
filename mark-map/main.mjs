const je = [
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
const qn = /* @__PURE__ */ new Set([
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
function P(t) {
  let e = 0, n = 0;
  const i = /* @__PURE__ */ new Set();
  function s(a) {
    const h = J(a);
    return n += h, (h > 32768 || n > 65536) && c("Resource_limit"), a;
  }
  function r(a, h) {
    if ((++e > 4096 || h > 16 || (n += 16) > 65536) && c("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || c("Invalid_request"), a;
    (typeof a != "object" || i.has(a)) && c("Invalid_request");
    const f = Array.isArray(a), d = Object.getPrototypeOf(a);
    (f ? d !== Array.prototype : d !== Object.prototype && d !== null) && c("Invalid_request"), i.add(a);
    try {
      const p = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(p).some((w) => typeof w != "string") && c("Invalid_request"), f)
        return a.length > 4096 && c("Resource_limit"), Object.keys(p).length !== a.length + 1 && c("Invalid_request"), Array.from({ length: a.length }, (w, S) => {
          const C = p[String(S)];
          return (!C || !("value" in C)) && c("Invalid_request"), r(C.value, h + 1);
        });
      const g = /* @__PURE__ */ Object.create(null);
      for (const w of Object.keys(p)) {
        const S = p[w];
        "value" in S || c("Invalid_request"), g[s(w)] = r(S.value, h + 1);
      }
      return g;
    } finally {
      i.delete(a);
    }
  }
  return r(t, 0);
}
function T(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && c("Invalid_request"), t;
  if (typeof t == "string")
    return P(t), t.length || c("Invalid_request"), t;
  const e = P(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && c("Invalid_request"), { uuid: e.uuid };
}
function Ne(t) {
  if (t === void 0) return !1;
  const e = P(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && c("Invalid_request"), e.includeChildren === !0;
}
function On(t) {
  typeof t != "string" && c("Invalid_request"), P(t);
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
function Qt(t) {
  const e = P(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [n, i] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(n) && c("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && c("Invalid_request") : (!["before", "sibling", "start", "end"].includes(n) || typeof i != "boolean") && c("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && c("Invalid_request"), e;
}
function Et(t, e = !1) {
  const n = P(t);
  (!n || typeof n != "object" || Array.isArray(n)) && c("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && c("Resource_limit");
  for (const [s, r] of i)
    Lt(s), r === null ? e || c("Invalid_request") : typeof r != "string" && typeof r != "number" && typeof r != "boolean" && c("Unsupported");
  return Object.fromEntries(i);
}
function jn(t) {
  const e = P(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [n, i] of Object.entries(e))
    (n === "uuid" || n === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && c("Invalid_request"), n === "keepUUID" && i && c("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function Nn(t) {
  const e = P(t);
  let n = 0, i = 0;
  const s = (r) => {
    ++n > 32 && c("Resource_limit"), (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
    for (const h of Object.keys(r))
      (h === "uuid" || h === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(h) || c("Invalid_request");
    typeof r.content != "string" && c("Invalid_request");
    const a = Et(
      "properties" in r ? r.properties : {}
    );
    return i += Object.keys(a).length, i > 32 && c("Resource_limit"), "children" in r && !Array.isArray(r.children) && c("Invalid_request"), {
      content: ot(r.content),
      properties: a,
      children: Array.isArray(r.children) ? r.children.map(s) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(s);
}
function Be(t) {
  const e = P(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "properties")) && c("Invalid_request"), Et("properties" in e ? e.properties : {});
}
function Lt(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && c("Invalid_request"), J(t) > 64 && c("Resource_limit"), t;
}
function ot(t) {
  return typeof t != "string" && c("Invalid_request"), P(t);
}
function Bn(t, e, n = !1) {
  if (t === void 0) return;
  const i = P(t);
  (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
  for (const [s, r] of Object.entries(i))
    e.includes(s) || c("Invalid_request"), n && typeof r != "boolean" && c("Invalid_request"), (!n || r !== !1) && c("Unsupported");
}
function Rn(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || c("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > je.length || e.some((n) => !je.includes(n)) || new Set(e).size !== e.length) && c("Invalid_request"), it({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let Mt = null, Dt = null, ie = !1, ft = !1;
const dt = /* @__PURE__ */ new Set(), se = [], Ht = [];
let re = 0;
function he(t) {
  return dt.add(t), Promise.prototype.then.call(
    t,
    () => dt.delete(t),
    () => dt.delete(t)
  ), t;
}
class zn extends Promise {
  then(e, n) {
    return he(super.then(e, n));
  }
}
function y(t) {
  if (!Mt) return Promise.reject(new st("Invalid_request"));
  const e = t(Mt).catch((n) => {
    throw typeof n == "string" && qn.has(n) ? new st(n) : n;
  });
  return he(e);
}
function Un(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new st("Unsupported")) : ie ? t === void 0 ? Promise.resolve() : Promise.reject(new st("Unsupported")) : new zn(
    (e, n) => se.push({ callback: t, resolve: e, reject: n })
  );
}
function bt(t, e) {
  const n = e.map((i) => {
    if (i instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(i, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && c("Invalid_request"), s.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(P(i));
  }).join(" ");
  re += J(n), (re > 8192 || Ht.length >= 32) && c("Resource_limit"), Ht.push({ level: t, text: n });
}
function Re(t, ...e) {
  (typeof t != "string" || !t.length) && c("Invalid_request");
  const n = P({ query: t, inputs: e });
  return y(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const Qe = /* @__PURE__ */ new Map(), ze = /* @__PURE__ */ new Map();
function Xn(t) {
  return y(
    (e) => e.allocateCallback(
      (n, i) => $t(n, async () => (await t(i ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && c("Invalid_request"), e.slot));
}
function Ln(t, e, n) {
  n.set(t, e);
  let i = ze.get(t);
  return i || (i = Xn((s) => {
    const r = Qe.get(t);
    if (r) return r(s);
  }), ze.set(t, i)), i;
}
function ue(t) {
  for (const [e, n] of t) Qe.set(e, n);
}
async function vt(t, e, n, i) {
  if (e > 64 && c("Resource_limit"), t !== null && typeof t == "object" && fe.has(t))
    return vt(t.value, e, n, i);
  if (typeof t == "function")
    return { slot: await Ln(n.join("/"), t, i) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return J(t) > 65536 && c("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || c("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && c("Resource_limit");
    const s = [];
    for (let r = 0; r < t.length; r++)
      s.push(await vt(t[r], e + 1, [...n, String(r)], i));
    return s;
  }
  if (typeof t == "object") {
    const s = Object.getPrototypeOf(t);
    s !== Object.prototype && s !== null && c("Invalid_request");
    const r = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(t))
      J(a) > 128 && c("Resource_limit"), r[a] = await vt(
        t[a],
        e + 1,
        [...n, a],
        i
      );
    return r;
  }
  c("Invalid_request");
}
const oe = /* @__PURE__ */ new Map();
let Jt = !1;
function Dn() {
  if (Jt || oe.size === 0) return;
  Jt = !0;
  const t = Promise.resolve().then(async () => {
    Jt = !1;
    for (const [e, n] of oe)
      try {
        const i = /* @__PURE__ */ new Map(), s = await vt(await n(), 0, [e], i);
        await y((r) => r.setUiTree(e, s)), ue(i);
      } catch (i) {
        if (i instanceof st && i.code === "Invalid_request")
          return;
        bt("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  he(t);
}
const fe = /* @__PURE__ */ new WeakSet();
function Hn(t) {
  let e = t;
  const n = {
    get value() {
      return e;
    },
    set value(i) {
      Object.is(i, e) || (e = i, Dn());
    }
  };
  return fe.add(n), n;
}
function Wn(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request"), J(t) > 64 && c("Resource_limit"), t;
}
function j(t, e, n) {
  for (const i of Object.keys(t))
    e.includes(i) || c("Invalid_request");
  typeof n != "string" && c("Invalid_request");
}
function $(t, e) {
  return Object.freeze({ type: t, ...e });
}
const v = it({
  text(t) {
    return typeof t == "string" ? $("text", { content: t }) : (j(t, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text"), $("text", t));
  },
  button(t) {
    return j(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && c("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && c("Invalid_request"), $("button", t);
  },
  input(t) {
    return j(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && c("Invalid_request"), $("text-input", t);
  },
  checkbox(t) {
    return j(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && c("Invalid_request"), $("checkbox", t);
  },
  link(t) {
    return j(t, ["label", "url"], "link"), $("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? $("column", { children: t }) : (j(t, ["gap", "padding", "cross", "background", "children"], "column"), $("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? $("row", { children: t }) : (j(t, ["gap", "padding", "cross", "background", "children"], "row"), $("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return $("grid", { columns: 1, children: t });
    j(t, ["columns", "gap", "padding", "children"], "grid");
    const n = t.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && fe.has(n)) && c("Invalid_request"), $("grid", { ...t, children: e ?? t.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(t) {
    return j(t, ["diameter", "fill", "stroke", "strokeWidth"], "circle"), $("circle", t);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(t) {
    return j(t, ["value", "label", "onChange"], "slider"), typeof t.onChange != "function" && c("Invalid_request"), $("slider", t);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(t, e) {
    return Array.isArray(t) ? $("overlay", { children: t }) : (j(t, ["alignment", "children"], "overlay"), $("overlay", { ...t, children: e ?? t.children }));
  },
  align(t) {
    return j(t, ["alignment", "child"], "align"), $("align", t);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(t) {
    return j(t, ["child", "opacity", "onHover"], "hoverable"), typeof t.onHover != "function" && c("Invalid_request"), $("hoverable", t);
  },
  scroll(t) {
    return $("scroll", { child: t });
  },
  divider() {
    return $("divider", {});
  },
  spacer(t) {
    return $("spacer", t === void 0 ? {} : { size: t });
  },
  progress(t) {
    return $("progress", { value: t });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(t, e) {
    return Array.isArray(t) ? $("canvas", { children: t }) : (j(t, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function" || t.onWheel !== void 0 && typeof t.onWheel != "function" || t.onMeasure !== void 0 && typeof t.onMeasure != "function" || t.panEnabled !== void 0 && typeof t.panEnabled != "boolean") && c("Invalid_request"), $("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return j(t, ["key", "x", "y", "measure", "child"], "positioned"), t.measure !== void 0 && typeof t.measure != "boolean" && c("Invalid_request"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return j(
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
    return j(t, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), $("image", t);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(t) {
    return j(t, ["tex", "display"], "math"), $("math", t);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return j(t, ["uuid", "editable"], "block"), $("block", t);
  }
});
function te(t, e, n) {
  if (!ft) return Promise.reject(new st("Unsupported"));
  typeof n != "function" && c("Invalid_request");
  const i = P(e);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && c("Invalid_request"), t === "shortcut" && typeof i.binding != "string" && c("Invalid_request");
  const s = {
    kind: t,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (s.icon = i.icon), typeof i.binding == "string" && (s.binding = i.binding), y(
    (r) => r.registerChrome(
      P(s),
      (a) => $t(a, async () => (await n(), []))
    )
  );
}
function Ue(t) {
  const e = P(t);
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
const Xe = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, Le = { settings: !1, theme: !1, graph: !1, key: !1 };
function Xt(t, e) {
  return typeof e != "function" && c("Invalid_request"), Xe[t].push(e), Le[t] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      t,
      (i, s) => $t(i, async () => {
        const r = P(s);
        for (const a of Xe[t]) await a(r);
        return [];
      })
    )
  ).then(() => {
    Le[t] = !0;
  });
}
async function De(t, e, n) {
  typeof n != "function" && c("Invalid_request");
  const i = P(e), s = ["key", "title", "width", "height", "chrome"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((d) => !s.includes(d)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1) || i.chrome !== void 0 && i.chrome !== "framed" && i.chrome !== "frameless") && c("Invalid_request"), (J(i.key) > 64 || J(i.title) > 128) && c("Resource_limit");
  const r = i.key, a = { key: r, title: i.title, kind: t };
  typeof i.width == "number" && (a.width = i.width), typeof i.height == "number" && (a.height = i.height), typeof i.chrome == "string" && (a.chrome = i.chrome), await y((d) => d.registerSurface(a)), oe.set(r, n);
  const h = /* @__PURE__ */ new Map(), f = await vt(await n(), 0, [r], h);
  await y((d) => d.setUiTree(r, f)), ue(h);
}
const k = it({
  ready: Un,
  get baseInfo() {
    return Dt || c("Invalid_request"), Dt;
  },
  Editor: it({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && c("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await y((n) => n.setBulletThreading(e));
    },
    insertBatchBlock(t, e, n = {}) {
      const i = T(t), s = Nn(e), r = jn(n);
      return y((a) => a.insertBatchBlock(i, s, r));
    },
    prependBlockInPage(t, e, n = {}) {
      const i = T(t), s = ot(e), r = Be(n);
      return y(
        (a) => a.insertPageBlock(i, s, "prepend", r)
      );
    },
    appendBlockInPage(t, e, n = {}) {
      const i = T(t), s = ot(e), r = Be(n);
      return y(
        (a) => a.insertPageBlock(i, s, "append", r)
      );
    },
    patchBlockProperties(t, e) {
      const n = T(t), i = Et(e, !0);
      return y((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const n = T(t), i = Et(e);
      return y((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(t, e, n = {}) {
      const i = T(t), s = ot(e), r = P(n);
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      const { properties: a = {}, ...h } = r, f = Et(a), d = Qt(h);
      return y(
        (p) => p.createBlockWithProperties(i, s, d, f)
      );
    },
    getCurrentPageBlocksTree() {
      return y((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return y((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const n = T(t), i = On(e);
      return y((s) => s.getBlockProperty(n, i));
    },
    getPageProperties(t) {
      const e = T(t);
      return y((n) => n.getPageProperties(e));
    },
    getTodayPage() {
      return y((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && c("Unsupported"), y((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = T(t);
      return y((n) => n.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = T(t);
      return y((n) => n.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = T(t);
      return y((n) => n.removeBlock(e));
    },
    moveBlock(t, e, n = {}) {
      const i = T(t), s = T(e), r = P(n);
      return (!r || typeof r != "object" || Array.isArray(r) || Object.entries(r).some(
        ([a, h]) => !["before", "children"].includes(a) || typeof h != "boolean"
      ) || r.before && r.children) && c("Invalid_request"), y((a) => a.moveBlock(i, s, r));
    },
    createPage(t, e, n = {}) {
      const i = ot(t), s = P(n);
      if (i.trim() || c("Invalid_request"), e !== void 0) {
        const r = P(e);
        (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request"), Object.keys(r).length && c("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const [r, a] of Object.entries(s))
        r === "customUUID" ? (typeof a != "string" && c("Invalid_request"), Qt({ customUUID: a })) : r === "redirect" ? a !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(r) ? c("Unsupported") : c("Invalid_request");
      return y((r) => r.createPage(i, s));
    },
    renamePage(t, e) {
      const n = T(t), i = ot(e);
      return i.trim() || c("Invalid_request"), y((s) => s.renamePage(n, i));
    },
    deletePage(t) {
      const e = T(t);
      return y((n) => n.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = T(t);
      return y((n) => n.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = T(t);
      return y((n) => n.getSiblingBlock("next", e));
    },
    async checkEditing() {
      return (await y((t) => t.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await y((t) => t.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => y((t) => t.getCurrentBlock()),
    getCurrentPage: () => y((t) => t.getCurrentPage()),
    getBlock(t, e) {
      const n = Ne(e), i = T(t);
      return y(
        (s) => n ? s.getBlockTree(i) : s.getBlock(i)
      );
    },
    getPage(t, e) {
      Ne(e) && c("Unsupported");
      const n = T(t);
      return y((i) => i.getPage(n));
    },
    getBlockProperties(t) {
      const e = T(t);
      return y((n) => n.getBlockProperties(e));
    },
    insertBlock(t, e, n) {
      const i = T(t), s = ot(e), r = Qt(n);
      return y((a) => a.insertBlock(i, s, r));
    },
    updateBlock(t, e, n = {}) {
      const i = T(t), s = ot(e), r = P(n);
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      for (const h of Object.keys(r))
        h === "schema" && c("Unsupported"), h !== "properties" && c("Invalid_request");
      const a = "properties" in r ? r.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && c("Invalid_request"), Object.keys(a).length > 32 && c("Resource_limit");
      for (const [h, f] of Object.entries(a))
        Lt(h), f !== null && !["string", "number", "boolean"].includes(typeof f) && c("Unsupported");
      return y(
        (h) => h.updateBlock(
          i,
          s,
          a
        )
      );
    },
    upsertBlockProperty(t, e, n, i) {
      const s = T(t), r = Lt(e), a = P(n);
      return a === null && c("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && c("Unsupported"), Bn(i, ["reset", "entityId"], !0), y((h) => h.upsertBlockProperty(s, r, a));
    },
    removeBlockProperty(t, e) {
      const n = T(t), i = Lt(e);
      return y((s) => s.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(t) {
      const e = T(t);
      return y((n) => n.getPageLinkedReferences(e));
    }
  }),
  DB: it({
    q: Re,
    datascriptQuery: Re
  }),
  state: Hn,
  ui: v,
  useSettingsSchema(t) {
    if (!ft) return Promise.reject(new st("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && c("Invalid_request");
    const e = t.map((n) => {
      const i = P(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && c("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && c("Invalid_request"), i;
    });
    return y((n) => n.useSettingsSchema(e));
  },
  Settings: it({
    async all() {
      const t = await y((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    },
    async get(t) {
      const e = await y((i) => i.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
      const n = e;
      return Object.prototype.hasOwnProperty.call(n, t) ? n[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request");
      const n = P(e);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && c("Unsupported"), y((i) => i.updateSetting(t, n));
    }
  }),
  UI: it({
    registerPanel(t) {
      if (!ft) return Promise.reject(new st("Unsupported"));
      const e = P(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && c("Invalid_request"), (J(e.key) > 64 || J(e.title) > 128) && c("Resource_limit");
      const n = { key: e.key, title: e.title };
      return y((i) => i.registerSurface(n));
    },
    async setTree(t, e) {
      const n = Wn(t), i = /* @__PURE__ */ new Map(), s = await vt(e, 0, [n], i);
      await y((r) => r.setUiTree(n, s)), ue(i);
    },
    async panel(t, e) {
      return De("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return De("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && c("Invalid_request"), await y((n) => n.setSurfaceVisible(t, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(t) {
      return Xt("key", t);
    }
  }),
  App: it({
    navigate(t) {
      return y((e) => e.navigate(Ue(t)));
    },
    openInSidebar(t) {
      return y((e) => e.openInSidebar(Ue(t)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return y((t) => t.navigateBack());
    },
    navigateForward() {
      return y((t) => t.navigateForward());
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return te("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return te("shortcut", t, e);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(t, e) {
      return te("command-palette", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return Xt("settings", t);
    },
    onThemeModeChanged(t) {
      return Xt("theme", t);
    },
    onGraphChanged(t) {
      return Xt("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const t = P(await y((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    }
  }),
  Commands: it({
    registerEditorCommand(t, e) {
      if (!ft) return Promise.reject(new st("Unsupported"));
      typeof e != "function" && c("Invalid_request");
      const n = P(t);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((s) => {
        const r = s.codePointAt(0);
        return r < 32 || r >= 127 && r <= 159;
      })) && c("Invalid_request"), (J(n.key) > 64 || J(n.label) > 128) && c("Resource_limit");
      const i = { key: n.key, label: n.label };
      return y(
        (s) => s.registerEditorCommand(
          i,
          (r) => $t(r, async () => {
            const a = await e();
            return P(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: k });
Object.defineProperty(globalThis, "console", {
  value: it({
    log: (...t) => bt("info", t),
    info: (...t) => bt("info", t),
    warn: (...t) => bt("warn", t),
    error: (...t) => bt("error", t),
    debug: (...t) => bt("debug", t)
  })
});
async function $t(t, e) {
  Mt && c("Invalid_request"), Mt = t;
  try {
    const n = await e();
    for (; dt.size; ) await Promise.all([...dt]);
    return n;
  } finally {
    try {
      for (; Ht.length; ) {
        const n = Ht.shift();
        await y((i) => i.log(n.level, n.text));
      }
      re = 0;
    } finally {
      Mt = null;
    }
  }
}
async function Ki(t) {
  if (ft && c("Invalid_request"), ie) return [];
  ft = !0;
  try {
    return await $t(t, async () => {
      Dt = Rn(await y((n) => n.getPluginInfo())), ie = !0;
      const e = [];
      for (const n of se.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(Dt);
            return n.resolve(), i;
          }).then(
            () => n.resolve(),
            (i) => {
              throw n.reject(i), i;
            }
          )
        );
      for (await Promise.all(e); dt.size; ) await Promise.all([...dt]);
      return [];
    });
  } catch (e) {
    for (const n of se.splice(0))
      n.reject(e);
    throw e;
  } finally {
    ft = !1;
  }
}
function Fn(t) {
  var e = 0, n = t.children, i = n && n.length;
  if (!i) e = 1;
  else for (; --i >= 0; ) e += n[i].value;
  t.value = e;
}
function Gn() {
  return this.eachAfter(Fn);
}
function Yn(t) {
  var e = this, n, i = [e], s, r, a;
  do
    for (n = i.reverse(), i = []; e = n.pop(); )
      if (t(e), s = e.children, s) for (r = 0, a = s.length; r < a; ++r)
        i.push(s[r]);
  while (i.length);
  return this;
}
function Kn(t) {
  for (var e = this, n = [e], i, s; e = n.pop(); )
    if (t(e), i = e.children, i) for (s = i.length - 1; s >= 0; --s)
      n.push(i[s]);
  return this;
}
function Vn(t) {
  for (var e = this, n = [e], i = [], s, r, a; e = n.pop(); )
    if (i.push(e), s = e.children, s) for (r = 0, a = s.length; r < a; ++r)
      n.push(s[r]);
  for (; e = i.pop(); )
    t(e);
  return this;
}
function Zn(t) {
  return this.eachAfter(function(e) {
    for (var n = +t(e.data) || 0, i = e.children, s = i && i.length; --s >= 0; ) n += i[s].value;
    e.value = n;
  });
}
function Qn(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function Jn(t) {
  for (var e = this, n = ti(e, t), i = [e]; e !== n; )
    e = e.parent, i.push(e);
  for (var s = i.length; t !== n; )
    i.splice(s, 0, t), t = t.parent;
  return i;
}
function ti(t, e) {
  if (t === e) return t;
  var n = t.ancestors(), i = e.ancestors(), s = null;
  for (t = n.pop(), e = i.pop(); t === e; )
    s = t, t = n.pop(), e = i.pop();
  return s;
}
function ei() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function ni() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function ii() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function si() {
  var t = this, e = [];
  return t.each(function(n) {
    n !== t && e.push({ source: n.parent, target: n });
  }), e;
}
function de(t, e) {
  var n = new Wt(t), i = +t.value && (n.value = t.value), s, r = [n], a, h, f, d;
  for (e == null && (e = oi); s = r.pop(); )
    if (i && (s.value = +s.data.value), (h = e(s.data)) && (d = h.length))
      for (s.children = new Array(d), f = d - 1; f >= 0; --f)
        r.push(a = s.children[f] = new Wt(h[f])), a.parent = s, a.depth = s.depth + 1;
  return n.eachBefore(li);
}
function ri() {
  return de(this).eachBefore(ai);
}
function oi(t) {
  return t.children;
}
function ai(t) {
  t.data = t.data.data;
}
function li(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function Wt(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
Wt.prototype = de.prototype = {
  constructor: Wt,
  count: Gn,
  each: Yn,
  eachAfter: Vn,
  eachBefore: Kn,
  sum: Zn,
  sort: Qn,
  path: Jn,
  ancestors: ei,
  descendants: ni,
  leaves: ii,
  links: si,
  copy: ri
};
const ci = "2.1.2", hi = {
  version: ci
}, { version: ui } = hi, fi = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function tn(t) {
  const e = Object.assign({}, fi, t);
  function n(h) {
    const f = e[h];
    return typeof f == "function" ? f : () => f;
  }
  function i(h) {
    const f = a(r(), h, (d) => d.children);
    return f.update(), f.data;
  }
  function s() {
    const h = n("nodeSize"), f = n("spacing");
    return class Je extends de.prototype.constructor {
      constructor(p) {
        super(p);
      }
      copy() {
        const p = a(this.constructor, this, (g) => g.children);
        return p.each((g) => g.data = g.data.data), p;
      }
      get size() {
        return h(this);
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
          (p, g) => Je.maxExtents(p, g.extents),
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
  function r() {
    const h = s(), f = n("nodeSize"), d = n("spacing");
    return class extends h {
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
        return en(this), nn(this), this;
      }
    };
  }
  function a(h, f, d) {
    const p = (g, w) => {
      const S = new h(g);
      Object.assign(S, {
        parent: w,
        depth: w === null ? 0 : w.depth + 1,
        height: 0,
        length: 1
      });
      const C = d(g) || [];
      return S.children = C.length === 0 ? null : C.map((R) => p(R, S)), S.children && Object.assign(S, S.children.reduce(
        (R, W) => ({
          height: Math.max(R.height, W.height + 1),
          length: R.length + W.length
        }),
        S
      )), S;
    };
    return p(f, null);
  }
  return Object.assign(i, {
    nodeSize(h) {
      return arguments.length ? (e.nodeSize = h, i) : e.nodeSize;
    },
    spacing(h) {
      return arguments.length ? (e.spacing = h, i) : e.spacing;
    },
    children(h) {
      return arguments.length ? (e.children = h, i) : e.children;
    },
    hierarchy(h, f) {
      const d = typeof f > "u" ? e.children : f;
      return a(s(), h, d);
    },
    dump(h) {
      const f = n("nodeSize"), d = (p) => (g) => {
        const w = p + "  ", S = p + "    ", { x: C, y: R } = g, W = f(g), q = g.children || [], z = q.length === 0 ? " " : `,${w}children: [${S}${q.map(d(S)).join(S)}${w}],${p}`;
        return `{ size: [${W.join(", ")}],${w}x: ${C}, y: ${R}${z}},`;
      };
      return d(`
`)(h);
    }
  }), i;
}
tn.version = ui;
const en = (t, e = 0) => (t.y = e, (t.children || []).reduce((n, i) => {
  const [s, r] = n;
  en(i, t.y + t.ySize);
  const a = (s === 0 ? i.lExt : i.rExt).bottom;
  s !== 0 && pi(t, s, r);
  const h = ki(a, s, r);
  return [s + 1, h];
}, [0, null]), di(t), xi(t), t), nn = (t, e, n) => {
  typeof e > "u" && (e = -t.relX - t.prelim, n = 0);
  const i = e + t.relX;
  return t.relX = i + t.prelim - n, t.prelim = 0, t.x = n + t.relX, (t.children || []).forEach((s) => nn(s, i, t.x)), t;
}, di = (t) => {
  (t.children || []).reduce((e, n) => {
    const [i, s] = e, r = i + n.shift, a = s + r + n.change;
    return n.relX += a, [r, a];
  }, [0, 0]);
}, pi = (t, e, n) => {
  const i = t.children[e - 1], s = t.children[e];
  let r = i, a = i.relX, h = s, f = s.relX, d = !0;
  for (; r && h; ) {
    r.bottom > n.lowY && (n = n.next);
    const p = a + r.prelim - (f + h.prelim) + r.xSize / 2 + h.xSize / 2 + r.spacing(h);
    (p > 0 || p < 0 && d) && (f += p, _i(s, p), gi(t, e, n.index, p)), d = !1;
    const g = r.bottom, w = h.bottom;
    g <= w && (r = mi(r), r && (a += r.relX)), g >= w && (h = yi(h), h && (f += h.relX));
  }
  !r && h ? bi(t, e, h, f) : r && !h && vi(t, e, r, a);
}, _i = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, gi = (t, e, n, i) => {
  const s = t.children[e], r = e - n;
  if (r > 1) {
    const a = i / r;
    t.children[n + 1].shift += a, s.shift -= a, s.change -= i - a;
  }
}, yi = (t) => t.hasChildren ? t.firstChild : t.lThr, mi = (t) => t.hasChildren ? t.lastChild : t.rThr, bi = (t, e, n, i) => {
  const s = t.firstChild, r = s.lExt, a = t.children[e];
  r.lThr = n;
  const h = i - n.relX - s.lExtRelX;
  r.relX += h, r.prelim -= h, s.lExt = a.lExt, s.lExtRelX = a.lExtRelX;
}, vi = (t, e, n, i) => {
  const s = t.children[e], r = s.rExt, a = t.children[e - 1];
  r.rThr = n;
  const h = i - n.relX - s.rExtRelX;
  r.relX += h, r.prelim -= h, s.rExt = a.rExt, s.rExtRelX = a.rExtRelX;
}, xi = (t) => {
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
}, ki = (t, e, n) => {
  for (; n !== null && t >= n.lowY; )
    n = n.next;
  return {
    lowY: t,
    index: e,
    next: n
  };
}, Pt = Math.PI, ae = 2 * Pt, ut = 1e-6, wi = ae - ut;
function sn(t) {
  this._ += t[0];
  for (let e = 1, n = t.length; e < n; ++e)
    this._ += arguments[e] + t[e];
}
function Ii(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return sn;
  const n = 10 ** e;
  return function(i) {
    this._ += i[0];
    for (let s = 1, r = i.length; s < r; ++s)
      this._ += Math.round(arguments[s] * n) / n + i[s];
  };
}
function rn(t, e, n, i) {
  return t === n && e === i;
}
function Si(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return rn;
  const n = 10 ** e, i = function(s) {
    return Math.round(s * n);
  };
  return function(s, r, a, h) {
    return i(s) === i(a) && i(r) === i(h);
  };
}
class Ai {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? sn : Ii(e), this._equal = e == null ? rn : Si(e);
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
    let a = this._x1, h = this._y1, f = i - e, d = s - n, p = a - e, g = h - n, w = p * p + g * g;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = n}`;
    else if (w > ut) if (!(Math.abs(g * f - d * p) > ut) || !r)
      this._append`L${this._x1 = e},${this._y1 = n}`;
    else {
      let S = i - a, C = s - h, R = f * f + d * d, W = S * S + C * C, q = Math.sqrt(R), z = Math.sqrt(w), pt = r * Math.tan((Pt - Math.acos((R + w - W) / (2 * q * z))) / 2), tt = pt / z, xt = pt / q;
      Math.abs(tt - 1) > ut && this._append`L${e + tt * p},${n + tt * g}`, this._append`A${r},${r},0,0,${+(g * S > p * C)},${this._x1 = e + xt * f},${this._y1 = n + xt * d}`;
    }
  }
  arc(e, n, i, s, r, a) {
    if (e = +e, n = +n, i = +i, a = !!a, i < 0) throw new Error(`negative radius: ${i}`);
    let h = i * Math.cos(s), f = i * Math.sin(s), d = e + h, p = n + f, g = 1 ^ a, w = a ? s - r : r - s;
    if (this._x1 === null ? this._append`M${d},${p}` : (Math.abs(this._x1 - d) > ut || Math.abs(this._y1 - p) > ut) && this._append`L${d},${p}`, !!i) {
      if (w < 0 && (w = w % ae + ae), w > wi)
        this._append`A${i},${i},0,1,${g},${e - h},${n - f}A${i},${i},0,1,${g},${this._x1 = d},${this._y1 = p}`;
      else if (w > ut) {
        const S = e + i * Math.cos(r), C = n + i * Math.sin(r);
        if (w >= Pt && this._equal(d, p, S, C)) {
          w /= 2;
          let R = s + w;
          this._append`A${i},${i},0,${+(w >= Pt)},${g},${e + i * Math.cos(R)},${n + i * Math.sin(R)}`;
        }
        this._append`A${i},${i},0,${+(w >= Pt)},${g},${this._x1 = S},${this._y1 = C}`;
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
function He(t) {
  return function() {
    return t;
  };
}
const We = 1e-12;
function Pi(t) {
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
  }, () => new Ai(e);
}
var Ei = Array.prototype.slice;
function Mi(t) {
  return t[0];
}
function $i(t) {
  return t[1];
}
class Ti {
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
function Ci(t) {
  return new Ti(t, !0);
}
function qi(t) {
  return t.source;
}
function Oi(t) {
  return t.target;
}
function ji(t) {
  let e = qi, n = Oi, i = Mi, s = $i, r = null, a = null, h = Pi(f);
  function f() {
    let d;
    const p = Ei.call(arguments), g = e.apply(this, p), w = n.apply(this, p);
    if (r == null && (a = t(d = h())), a.lineStart(), p[0] = g, a.point(+i.apply(this, p), +s.apply(this, p)), p[0] = w, a.point(+i.apply(this, p), +s.apply(this, p)), a.lineEnd(), d) return a = null, d + "" || null;
  }
  return f.source = function(d) {
    return arguments.length ? (e = d, f) : e;
  }, f.target = function(d) {
    return arguments.length ? (n = d, f) : n;
  }, f.x = function(d) {
    return arguments.length ? (i = typeof d == "function" ? d : He(+d), f) : i;
  }, f.y = function(d) {
    return arguments.length ? (s = typeof d == "function" ? d : He(+d), f) : s;
  }, f.context = function(d) {
    return arguments.length ? (d == null ? r = a = null : a = t(r = d), f) : r;
  }, f;
}
function Ni() {
  return ji(Ci);
}
function Ft() {
}
function Fe(t, e, n) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + n) / 6
  );
}
function pe(t) {
  this._context = t;
}
pe.prototype = {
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
        Fe(this, this._x1, this._y1);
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
        Fe(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function on(t, e) {
  this._basis = new pe(t), this._beta = e;
}
on.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var t = this._x, e = this._y, n = t.length - 1;
    if (n > 0)
      for (var i = t[0], s = e[0], r = t[n] - i, a = e[n] - s, h = -1, f; ++h <= n; )
        f = h / n, this._basis.point(
          this._beta * t[h] + (1 - this._beta) * (i + f * r),
          this._beta * e[h] + (1 - this._beta) * (s + f * a)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(t, e) {
    this._x.push(+t), this._y.push(+e);
  }
};
(function t(e) {
  function n(i) {
    return e === 1 ? new pe(i) : new on(i, e);
  }
  return n.beta = function(i) {
    return t(+i);
  }, n;
})(0.85);
function Gt(t, e, n) {
  t._context.bezierCurveTo(
    t._x1 + t._k * (t._x2 - t._x0),
    t._y1 + t._k * (t._y2 - t._y0),
    t._x2 + t._k * (t._x1 - e),
    t._y2 + t._k * (t._y1 - n),
    t._x2,
    t._y2
  );
}
function _e(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
_e.prototype = {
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
        Gt(this, this._x1, this._y1);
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
        Gt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new _e(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function ge(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ge.prototype = {
  areaStart: Ft,
  areaEnd: Ft,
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
        Gt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new ge(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function ye(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ye.prototype = {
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
        Gt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new ye(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function me(t, e, n) {
  var i = t._x1, s = t._y1, r = t._x2, a = t._y2;
  if (t._l01_a > We) {
    var h = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, f = 3 * t._l01_a * (t._l01_a + t._l12_a);
    i = (i * h - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / f, s = (s * h - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / f;
  }
  if (t._l23_a > We) {
    var d = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, p = 3 * t._l23_a * (t._l23_a + t._l12_a);
    r = (r * d + t._x1 * t._l23_2a - e * t._l12_2a) / p, a = (a * d + t._y1 * t._l23_2a - n * t._l12_2a) / p;
  }
  t._context.bezierCurveTo(i, s, r, a, t._x2, t._y2);
}
function an(t, e) {
  this._context = t, this._alpha = e;
}
an.prototype = {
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
        me(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new an(i, e) : new _e(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function ln(t, e) {
  this._context = t, this._alpha = e;
}
ln.prototype = {
  areaStart: Ft,
  areaEnd: Ft,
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
        me(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new ln(i, e) : new ge(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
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
        me(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new cn(i, e) : new ye(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Ge(t) {
  return t < 0 ? -1 : 1;
}
function Ye(t, e, n) {
  var i = t._x1 - t._x0, s = e - t._x1, r = (t._y1 - t._y0) / (i || s < 0 && -0), a = (n - t._y1) / (s || i < 0 && -0), h = (r * s + a * i) / (i + s);
  return (Ge(r) + Ge(a)) * Math.min(Math.abs(r), Math.abs(a), 0.5 * Math.abs(h)) || 0;
}
function Ke(t, e) {
  var n = t._x1 - t._x0;
  return n ? (3 * (t._y1 - t._y0) / n - e) / 2 : e;
}
function ee(t, e, n) {
  var i = t._x0, s = t._y0, r = t._x1, a = t._y1, h = (r - i) / 3;
  t._context.bezierCurveTo(i + h, s + h * e, r - h, a - h * n, r, a);
}
function le(t) {
  this._context = t;
}
le.prototype = {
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
        ee(this, this._t0, Ke(this, this._t0));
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
          this._point = 3, ee(this, Ke(this, n = Ye(this, t, e)), n);
          break;
        default:
          ee(this, this._t0, n = Ye(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = n;
    }
  }
};
Object.create(le.prototype).point = function(t, e) {
  le.prototype.point.call(this, e, t);
};
const hn = /!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/, un = /\$\$([^$]+?)\$\$/, fn = /(?<![$\\])\$([^$\n]+?)\$(?!\$)/, dn = /\\begin\{equation\}([\s\S]*?)\\end\{equation\}/m;
function Bi(t) {
  const e = hn.exec(t);
  if (!e) return { url: null, stripped: t };
  let n = e[2];
  const i = n.toLowerCase();
  if (!/\.(png|jpe?g|webp)(\?.*)?$/.test(i)) return { url: null, stripped: t };
  if (n.indexOf("../assets/") === 0) n = "asset:" + n.substring(10);
  else if (n.indexOf("assets/") === 0) n = "asset:" + n.substring(7);
  else if (n.indexOf("https://") !== 0 && n.indexOf("http://") !== 0) return { url: null, stripped: t };
  return { url: n, stripped: t.replace(e[0], "") };
}
function Ri(t) {
  const e = dn.exec(t);
  if (e)
    return { tex: e[1].trim(), stripped: t.replace(e[0], ""), display: !0 };
  const n = un.exec(t);
  if (n)
    return { tex: n[1].trim(), stripped: t.replace(n[0], ""), display: !0 };
  const i = fn.exec(t);
  return i ? { tex: i[1].trim(), stripped: t.replace(i[0], ""), display: !1 } : { tex: null, stripped: t, display: !1 };
}
function zi(t) {
  const e = t, n = e[":logseq.property.node/display-type"] ?? e.displayType;
  return typeof n == "string" ? n : null;
}
const Ve = [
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
], Ui = [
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
], mt = [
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
], Xi = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function Li(t) {
  const e = [...t.matchAll(Xi)];
  if (e.length === 0) return t;
  let n = t;
  for (const i of e)
    try {
      const s = await k.Editor.getBlock(i[1]), r = s?.content ? be(s.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(r);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function be(t) {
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
function Di(t) {
  const e = t.content ?? "", n = t.properties;
  if (n) {
    for (const r of Object.keys(n))
      if (r.toLowerCase().indexOf("markmapdisplay") !== -1 && n[r] === "hidden")
        return !1;
  }
  if (e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const i = be(e).replace(/^[#\s]+/, "").trim(), s = Array.isArray(t.children) && t.children.length > 0;
  return i.length > 0 || s || hn.test(e) || un.test(e) || fn.test(e) || dn.test(e);
}
async function ce(t, e = "r") {
  if (!Di(t)) return null;
  const n = await Li(t.content ?? ""), i = Bi(n), s = Ri(i.stripped), r = zi(t) === "math" && i.stripped.trim() ? { tex: i.stripped.trim(), stripped: "", display: !0 } : s, a = be(r.stripped).replace(/^[#\s]+/, "").trim(), h = t.collapsed === !0, f = [];
  if (!h && Array.isArray(t.children))
    for (let d = 0; d < t.children.length; d++) {
      const p = await ce(t.children[d], `${e}.${d}`);
      p && f.push(p);
    }
  return !a && !i.url && !r.tex && f.length === 0 ? null : {
    title: a || " ",
    imageUrl: i.url,
    mathTex: r.tex,
    mathDisplay: r.display,
    uuid: t.uuid ?? null,
    /* uuid keys are stable across relayout; anonymous nodes fall back to
       their tree path, stable as long as the structure is */
    key: t.uuid ?? `anon-${e}`,
    children: f
  };
}
function Hi(t, e, n) {
  return { width: Math.min(320, Math.max(40, t.length * 8 + 18, e ? 116 : 0, n ? 90 : 0)), height: 32 + (e ? 108 : 0) + (n ? 34 : 0) };
}
function Wi(t, e) {
  const n = e[t.key];
  return n ? { width: n.width, height: n.height } : Hi(t.title, t.imageUrl, t.mathTex);
}
function pn(t, e, n, i) {
  const { width: s, height: r } = Wi(t, i);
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
      (a, h) => pn(a, e + 1, e === 0 ? h : n, i)
    )
  };
}
const ne = 12, Ze = 60;
function Fi(t) {
  const e = tn({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (h) => [h.data.height + ne, h.data.width + Ze],
    spacing: (h, f) => h.parent === f.parent ? 0 : Ze / 2
  }), n = e.hierarchy(t);
  e(n);
  const i = [];
  let s = 1 / 0, r = -1 / 0, a = -1 / 0;
  return n.each((h) => {
    const f = h.y, d = h.x;
    i.push({ node: h.data, cx: f, cy: d }), s = Math.min(s, d - (h.data.height + ne) / 2), r = Math.max(r, d + (h.data.height + ne) / 2), a = Math.max(a, f + h.data.width);
  }), { nodes: i, width: a, height: r - s };
}
const Gi = Ni().x((t) => t[0]).y((t) => t[1]);
function Yi(t, e, n, i) {
  const s = String(Gi({ source: [t, e], target: [n, i] })), r = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    s
  );
  if (!r) return [];
  const a = r.slice(1).map(Number);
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
  const i = k.state("light-gray"), s = k.state(!1), r = async () => {
    try {
      return (await k.App.getHostInfo()).preferences?.themeMode === "dark" ? "dark-gray" : "light-gray";
    } catch {
      return "light-gray";
    }
  }, a = async () => {
    s.value = !1, i.value = await r(), k.Settings.set("markmapTheme", "auto");
  }, h = (l) => {
    s.value = !0, i.value = l, k.Settings.set("markmapTheme", l);
  }, f = () => {
    h(mt[Math.floor(Math.random() * mt.length)].key);
  };
  k.Settings.get("markmapTheme").then(async (l) => {
    typeof l == "string" && mt.some((o) => o.key === l) ? (s.value = !0, i.value = l) : i.value = await r();
  }), k.App.onThemeModeChanged(() => {
    s.value || r().then((l) => {
      s.value || (i.value = l);
    });
  });
  const d = {}, p = k.state(0), g = { offsetX: 0, offsetY: 0, scale: 1 }, w = k.state(0), S = k.state(null);
  let C = [], R = [], W = 0, q = 0, z = 0, pt = 0;
  const tt = k.state(!1), xt = k.state(!1), Tt = k.state(!1), Yt = ["#000000", "#ed153d", "#ed9a26", "#ede215", "#30bd20", "#2656bf", "#c24aed", "#bf6b26"], U = k.state(!1);
  let ve = !0;
  try {
    v.canvas({ panEnabled: !0, children: [] });
  } catch {
    ve = !1;
  }
  const Ct = k.state("stylus"), kt = k.state(3), at = k.state(5), rt = k.state("solid"), lt = k.state(null), X = k.state([]), _t = [], wt = [];
  let gt = [], L = null, Kt = 0;
  const _n = (l) => {
    L && (Kt += 1, !(Kt < 6) && (Kt = 0, X.value = [...X.value]));
  }, xe = (l, o = 0) => {
    let _ = o;
    for (const m of l.children)
      _ = Math.max(_, xe(m, o + 1));
    return _;
  }, gn = () => {
    S.value = null, C = [], R = [], W = 0;
    const l = t.value;
    pt = l ? xe(l) : 0, z = pt, q = z;
  }, It = (l) => {
    t.value = l, gn();
  };
  async function ke() {
    e.value = !0;
    try {
      const l = await k.Editor.getCurrentBlock();
      if (l?.uuid) {
        const m = await k.Editor.getBlockTree(l.uuid), x = m ? await ce(m) : null;
        It(x), e.value = !1;
        return;
      }
      const o = await k.Editor.getCurrentPageBlocksTree(), _ = [];
      for (const m of o ?? []) {
        const x = await ce(m);
        x && _.push(x);
      }
      if (_.length === 0)
        It(null);
      else if (_.length === 1)
        It(_[0]);
      else {
        const m = await k.Editor.getCurrentPage();
        It({
          title: m?.name ?? "page",
          uuid: null,
          key: "virtual-root",
          children: _
        });
      }
    } catch {
      It(null);
    }
    e.value = !1;
  }
  const qt = async () => {
    await ke(), Vt();
  };
  await k.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    qt
  ), await k.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    qt
  ), await k.App.registerCommandPalette(
    { key: "mark-map-palette", label: "Markmap: open mindmap mode" },
    qt
  ), await k.Commands.registerEditorCommand(
    { key: "markmap", label: "Markmap: open mindmap mode" },
    () => (qt(), [])
  ), k.App.onGraphChanged(() => ke());
  const St = (l, o) => {
    if (l.key === o) return l;
    for (const _ of l.children) {
      const m = St(_, o);
      if (m) return m;
    }
    return null;
  }, At = () => {
    const l = t.value;
    if (!l) return null;
    const o = S.value;
    return o ? St(l, o) : l;
  }, we = (l, o) => {
    o(l);
    for (const _ of l.children) we(_, o);
  }, Ie = (l, o) => {
    we(l, (_) => {
      delete o[_.key];
    });
  }, Ot = (l) => {
    const o = { ...n.value };
    Ie(l, o), n.value = o;
  }, jt = (l) => {
    g.scale = Math.min(4, Math.max(0.2, g.scale * l)), w.value += 1;
  }, Nt = 720, Bt = 480;
  let et = { width: 400, height: 200 };
  const Se = () => Math.min(
    2,
    Math.max(0.2, Math.min(Nt / et.width, Bt / et.height))
  ), Vt = () => {
    const l = Se();
    g.scale = l, g.offsetX = Math.max(8, (Nt - et.width * l) / 2), g.offsetY = Math.max(8, (Bt - et.height * l) / 2), w.value += 1;
  }, Ae = (l) => {
    const o = Se(), _ = et.width >= et.height;
    g.scale = o, _ ? (g.offsetX = l === "start" ? 8 : Math.max(8, Nt - et.width * o - 8), g.offsetY = Math.max(8, (Bt - et.height * o) / 2)) : (g.offsetX = Math.max(8, (Nt - et.width * o) / 2), g.offsetY = l === "start" ? 8 : Math.max(8, Bt - et.height * o - 8)), w.value += 1;
  }, Rt = (l) => {
    const o = At();
    if (!o) return;
    const _ = { ...n.value };
    Ie(o, _);
    const m = (x, A) => {
      A >= l && x.children.length > 0 && (_[x.key] = !0);
      for (const I of x.children) m(I, A + 1);
    };
    m(o, 0), n.value = _;
  }, yn = (l) => {
    q = Math.max(0, l), Rt(q);
  }, mn = () => {
    const l = At();
    if (!l) return;
    const o = { ...n.value }, _ = (m) => {
      if (o[m.key] === !0 && m.children.length > 0)
        return delete o[m.key], !0;
      for (const x of m.children)
        if (_(x)) return !0;
      return !1;
    };
    _(l) && (n.value = o);
  }, bn = () => {
    const l = At();
    if (!l) return;
    const o = { ...n.value }, _ = (m) => {
      for (let x = m.children.length - 1; x >= 0; x--)
        if (_(m.children[x])) return !0;
      return m.children.length > 0 && o[m.key] !== !0 ? (o[m.key] = !0, !0) : !1;
    };
    _(l) && (n.value = o);
  }, vn = () => {
    const l = At();
    if (!l || l.children.length === 0) return;
    C.push(l.key), R.push(W), W = 0;
    const o = l.children[W];
    S.value = o.key, Ot(o), z = Math.max(0, z - 1), q = z;
  }, xn = () => {
    if (C.length === 0 || !t.value) return;
    const l = C.pop();
    W = R.pop() ?? 0;
    const o = St(t.value, l);
    o && (S.value = o.key, Ot(o), z += 1, q = z);
  }, Pe = (l) => {
    const o = t.value, _ = C[C.length - 1];
    if (!o || !_) return;
    const m = St(o, _), x = m?.children[W + l];
    !m || !x || (W += l, S.value = x.key);
  }, Ee = () => {
    const l = t.value;
    l && (S.value = null, C = [], R = [], W = 0, Ot(l), z = pt, q = z);
  }, Me = (l) => {
    const o = l.points;
    if (o.length < 2) return [];
    const [_, m] = o[0], [x, A] = o[o.length - 1], I = (O, V) => [O - _, V - m];
    if (l.mode === "draw" || l.mode === "stylus") return o.map(([O, V]) => I(O, V));
    const [E, M] = I(x, A);
    if (l.mode === "line" || l.mode === "arrow") return [[0, 0], [E, M]];
    if (l.mode === "rectangle") return [[0, 0], [E, 0], [E, M], [0, M], [0, 0]];
    const F = [], G = E / 2, N = M / 2, Y = Math.abs(E) / 2, Q = Math.abs(M) / 2, K = 32;
    for (let O = 0; O <= K; O++) {
      const V = O / K * Math.PI * 2;
      F.push([G + Y * Math.cos(V), N + Q * Math.sin(V)]);
    }
    return F;
  }, kn = (l, o) => {
    if (l.length < 2) return [];
    if (o === "solid") {
      const A = [{ type: "move", x: l[0][0], y: l[0][1] }];
      for (let I = 1; I < l.length; I++) A.push({ type: "line", x: l[I][0], y: l[I][1] });
      return A;
    }
    const _ = o === "dashed" ? 4 : 1, m = o === "dashed" ? 4 : 7, x = [];
    for (let A = 1; A < l.length; A++) {
      const [I, E] = l[A - 1], [M, F] = l[A], G = Math.hypot(M - I, F - E);
      if (G < 1e-3) continue;
      let N = 0, Y = !0;
      for (; N < G; ) {
        const Q = Math.min(G - N, Y ? _ : m), K = N / G, O = (N + Q) / G;
        Y && (x.push({
          type: "move",
          x: I + (M - I) * K,
          y: E + (F - E) * K
        }), x.push({
          type: "line",
          x: I + (M - I) * O,
          y: E + (F - E) * O
        })), N += Q, Y = !Y;
      }
    }
    return x;
  }, wn = (l) => {
    if (l.points.length < 2 || l.mode === "eraser") return [];
    const _ = Me(l), m = kn(_, l.lineStyle);
    if (l.mode === "arrow" && _.length >= 2) {
      const [x, A] = _[_.length - 1], I = Math.hypot(x, A) || 1, E = x / I, M = A / I, F = Math.min(14, I / 2) + l.width;
      for (const G of [1, -1]) {
        const N = 30 * Math.PI / 180 * G, Y = E * Math.cos(N) - M * Math.sin(N), Q = E * Math.sin(N) + M * Math.cos(N);
        m.push({ type: "move", x, y: A }), m.push({ type: "line", x: x - Y * F, y: A - Q * F });
      }
    }
    return m;
  }, In = (l, o, _, m, x, A, I, E) => {
    const M = (Q, K, O, V, zt, Ut) => (O - Q) * (Ut - K) - (V - K) * (zt - Q), F = M(l, o, _, m, x, A), G = M(l, o, _, m, I, E), N = M(x, A, I, E, l, o), Y = M(x, A, I, E, _, m);
    return F * G < 0 && N * Y < 0;
  }, Sn = (l, o, _, m, x) => {
    if (l.points.length < 2) return !1;
    const [A, I] = l.points[0], E = Me(l);
    for (let M = 1; M < E.length; M++) {
      const F = A + E[M - 1][0], G = I + E[M - 1][1], N = A + E[M][0], Y = I + E[M][1];
      if (In(o, _, m, x, F, G, N, Y)) return !0;
    }
    return !1;
  }, $e = () => {
    const l = _t.pop();
    if (l) {
      if (l.kind === "add") {
        const o = [...X.value], _ = o.lastIndexOf(l.stroke);
        _ >= 0 && (o.splice(_, 1), X.value = o);
      } else {
        const o = [...X.value];
        for (const _ of [...l.entries].sort((m, x) => m.index - x.index))
          o.splice(Math.min(_.index, o.length), 0, _.stroke);
        X.value = o;
      }
      wt.push(l);
    }
  }, Te = () => {
    const l = wt.pop();
    if (l) {
      if (l.kind === "add")
        X.value = [...X.value, l.stroke];
      else {
        const o = [...X.value];
        for (const _ of l.entries) {
          const m = o.indexOf(_.stroke);
          m >= 0 && o.splice(m, 1);
        }
        X.value = o;
      }
      _t.push(l);
    }
  }, Ce = () => {
    X.value = [], _t.length = 0, wt.length = 0, gt = [];
  }, An = (l) => {
    if (!U.value) return;
    const o = l;
    if (!(!o || typeof o.x != "number" || typeof o.y != "number"))
      if (o.type === "down")
        L = {
          mode: Ct.value,
          color: Yt[kt.value % Yt.length],
          width: at.value,
          lineStyle: rt.value,
          points: [[o.x, o.y]]
        }, gt = [], wt.length = 0;
      else if (o.type === "move" && L)
        if (L.mode === "eraser") {
          const [_, m] = L.points[L.points.length - 1], x = [...X.value];
          let A = !1;
          for (let I = x.length - 1; I >= 0; I--) {
            const E = x[I];
            Sn(E, _, m, o.x, o.y) && (gt.push({ index: I, stroke: E }), x.splice(I, 1), A = !0);
          }
          A && (X.value = x), L.points.push([o.x, o.y]);
        } else
          L.points.push([o.x, o.y]), _n();
      else (o.type === "up" || o.type === "cancel") && L && (L.mode === "eraser" ? gt.length > 0 && (_t.push({ kind: "erase", entries: gt }), gt = []) : (L.points.push([o.x, o.y]), X.value = [...X.value, L], _t.push({ kind: "add", stroke: L })), L = null);
  };
  k.UI.onKey((l) => {
    const o = l.key, _ = l.ctrl || l.meta;
    if (_ && o === "p") {
      U.value = !U.value;
      return;
    }
    if (U.value && _ && !l.alt && o >= "1" && o <= "8" && o.length === 1) {
      kt.value = Number(o) - 1;
      return;
    }
    if (U.value && _ && o === "z") {
      l.shift ? Te() : $e();
      return;
    }
    if (U.value && _ && l.alt && o >= "1" && o <= "3") {
      rt.value = o === "1" ? "solid" : o === "2" ? "dashed" : "dotted";
      return;
    }
    if (U.value && _ && !l.alt && o === "9") {
      lt.value = "white";
      return;
    }
    if (U.value && _ && !l.alt && o === "0") {
      lt.value = "black";
      return;
    }
    const m = o === "?" || l.shift && o === "/";
    if (_ && o === "b") {
      a();
      return;
    }
    if (_ && (o === "[" || l.code === "BracketLeft")) {
      k.App.navigateBack();
      return;
    }
    if (_ && (o === "]" || l.code === "BracketRight")) {
      k.App.navigateForward();
      return;
    }
    if (U.value && l.alt && !_ && (o === "=" || o === "+")) {
      at.value = Math.min(10, at.value + 0.5);
      return;
    }
    if (U.value && l.alt && !_ && o === "-") {
      at.value = Math.max(1, at.value - 0.5);
      return;
    }
    if (!(_ || l.alt) && !(tt.value && !m && o !== "q" && o !== "Escape" && o !== "." && o !== ",")) {
      if (U.value) {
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
          Ce();
          return;
        }
        if (x[o]) {
          Ct.value = x[o];
          return;
        }
      }
      if (m)
        tt.value = !tt.value;
      else if (o === "q")
        k.UI.setPopupVisible("main", !1);
      else if (o !== "Escape") if (o === "`")
        f();
      else if (o === "-")
        jt(0.8);
      else if (o === "=")
        jt(1.25);
      else if (o === " ")
        l.shift ? Ae("start") : Vt();
      else if (o === "G" && l.shift)
        Ae("end");
      else if (o === "0")
        q = 0, Rt(0);
      else if (o >= "1" && o <= "5" && o.length === 1)
        yn(Number(o));
      else if (o === "9") {
        const x = At();
        x && Ot(x), q = z;
      } else o === "h" && !l.shift ? (q > 0 && (q -= 1), Rt(q)) : o === "l" && !l.shift ? (q < z && (q += 1), Rt(q)) : o === "j" && !l.shift ? mn() : o === "k" && !l.shift ? bn() : o === "p" ? Pe(-1) : o === "n" ? Pe(1) : o === "b" ? xn() : o === "." ? vn() : o === "," ? Ee() : o === "ArrowLeft" || o === "H" && l.shift ? (g.offsetX += 100, w.value += 1) : o === "ArrowRight" || o === "L" && l.shift ? (g.offsetX -= 100, w.value += 1) : o === "ArrowUp" || o === "K" && l.shift ? (g.offsetY += 100, w.value += 1) : (o === "ArrowDown" || o === "J" && l.shift) && (g.offsetY -= 100, w.value += 1);
    }
  }), await k.UI.popup({ key: "main", title: "Markmap", width: 1, height: 1, chrome: "frameless" }, () => {
    const l = t.value;
    if (!l)
      return v.column({ gap: 8, padding: 12 }, [
        v.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    w.value;
    const o = mt.find((u) => u.key === i.value) ?? mt[0], _ = n.value, m = S.value ? St(l, S.value) ?? l : l, x = /* @__PURE__ */ new Map(), A = (u) => {
      x.set(u.key, u.children.length);
      for (const b of u.children) A(b);
    };
    A(m);
    const I = (u) => ({
      ...u,
      children: _[u.key] ? [] : u.children.map(I)
    });
    p.value;
    const E = pn(I(m), 0, 0, d), { nodes: M, width: F, height: G } = Fi(E);
    et = { width: Math.max(80, F), height: Math.max(60, G) };
    const N = /* @__PURE__ */ new Map(), Y = /* @__PURE__ */ new Map();
    for (const u of M) {
      N.set(u.node, u);
      for (const b of u.node.children)
        M.find((Z) => Z.node === b) && Y.set(b, u);
    }
    let Q = 1 / 0;
    for (const u of M) Q = Math.min(Q, u.cy - u.node.height / 2);
    const K = -Q + 8, O = 8, V = [];
    for (const u of M) {
      const b = Ve[u.node.branch % Ve.length];
      u.cx + O, u.cy + K;
      const B = Y.get(u.node);
      if (B) {
        const H = B.cx + O + B.node.width, nt = B.cy + K, ht = u.cx + O, Zt = u.cy + K, Oe = Yi(H, nt, ht, Zt);
        Oe.length > 0 && V.push(
          v.path({
            key: `edge-${u.cx}-${u.cy}`,
            x: H,
            y: nt,
            commands: Oe,
            stroke: b,
            strokeWidth: 1.5
          })
        );
      }
      if (V.push(
        v.path({
          key: `underline-${u.node.key}`,
          x: u.cx + O - 1,
          y: u.cy + K + u.node.height / 2 - 2,
          commands: [
            { type: "move", x: 0, y: 0 },
            { type: "line", x: u.node.width + 3, y: 0 }
          ],
          stroke: b,
          strokeWidth: 1.5
        })
      ), V.push(
        v.positioned({
          key: `node-${u.node.key}`,
          x: u.cx + O,
          y: u.cy + K - u.node.height / 2,
          measure: !0,
          child: v.button({
            label: u.node.title,
            variant: "ghost",
            children: [v.column({
              gap: 4,
              padding: 0,
              children: [
                v.text({
                  content: u.node.title,
                  color: o.fg,
                  size: 16,
                  weight: 300,
                  lineHeight: 20
                }),
                ...u.node.imageUrl ? [v.image({
                  url: u.node.imageUrl,
                  alt: u.node.title,
                  maxWidth: 100,
                  maxHeight: 100,
                  minWidth: 50,
                  minHeight: 50
                })] : [],
                ...u.node.mathTex ? [v.math({ tex: u.node.mathTex, display: u.node.mathDisplay })] : []
              ]
            })],
            onPress: () => {
              u.node.uuid && k.App.navigate({ kind: "block", uuid: u.node.uuid });
            }
          })
        })
      ), (x.get(u.node.key) || 0) > 0) {
        const H = u.node.key, nt = _[H] === !0;
        V.push(
          v.positioned({
            key: `toggle-${H}`,
            x: u.cx + O + u.node.width + 2,
            y: u.cy + K - 9,
            child: v.button({
              label: "",
              variant: "ghost",
              children: [v.circle({
                diameter: 12,
                fill: nt ? b : "#ffffff",
                stroke: b,
                strokeWidth: 1.5
              })],
              onPress: () => {
                n.value = { ...n.value, [H]: !nt };
              }
            })
          })
        );
      }
    }
    const zt = X.value, Ut = L ? [...zt, L] : zt;
    for (let u = 0; u < Ut.length; u++) {
      const b = Ut[u], B = wn(b);
      B.length === 0 || b.points.length === 0 || V.push(
        v.path({
          key: `pen-${u}-${b.points.length}`,
          x: b.points[0][0],
          y: b.points[0][1],
          commands: B,
          stroke: b.color,
          strokeWidth: b.width
        })
      );
    }
    const D = (u, b, B = o.fg, Z = 14) => v.button({
      label: "",
      variant: "ghost",
      children: [v.text({ content: u, color: B, size: Z })],
      onPress: b
    }), Pn = v.column({ gap: 2, padding: 8 }, [
      D("+", () => jt(1.25), o.fg, 18),
      D("−", () => jt(1 / 1.25), o.fg, 18),
      D("⤢", () => Vt(), o.fg, 16)
    ]), En = v.hoverable({
      opacity: xt.value ? 1 : 0,
      child: v.column({ gap: 8, padding: 8 }, [
        D("⟳", () => f(), o.fg, 14),
        ...mt.map(
          (u) => v.button({
            label: "",
            variant: "ghost",
            children: [v.circle({ diameter: 16, fill: u.dot, stroke: u.fg, strokeWidth: 0.5 })],
            onPress: () => h(u.key)
          })
        ),
        D("⊗", () => void a(), o.fg, 14)
      ]),
      onHover: (u) => {
        const b = u;
        xt.value = b.hovered === !0;
      }
    }), yt = (u) => () => {
      Tt.value = !1, u();
    }, Mn = v.column({ gap: 2, padding: 6, background: o.bg }, [
      v.button({ label: "Prev Page", variant: "ghost", onPress: yt(() => void k.App.navigateBack()) }),
      v.button({ label: "Next Page", variant: "ghost", onPress: yt(() => void k.App.navigateForward()) }),
      v.button({ label: "Page View", variant: "ghost", onPress: yt(Ee) }),
      v.button({ label: "Pen", variant: "ghost", onPress: yt(() => {
        U.value = !U.value;
      }) }),
      v.button({ label: "Help", variant: "ghost", onPress: yt(() => {
        tt.value = !tt.value;
      }) }),
      v.button({ label: "Quit", variant: "ghost", onPress: yt(() => void k.UI.setPopupVisible("main", !1)) })
    ]), $n = v.column({ gap: 4, padding: 8 }, [
      ...Tt.value ? [Mn] : [],
      D("☰", () => {
        Tt.value = !Tt.value;
      }, o.fg, 16)
    ]), ct = (u, b) => D(u, () => {
      Ct.value = b;
    }, Ct.value === b ? "#ed153d" : o.fg, 14), Tn = v.row({ gap: 2, padding: 6, background: "#00000033" }, [
      D("↺", $e, _t.length > 0 ? o.fg : "#777777", 14),
      D("↻", Te, wt.length > 0 ? o.fg : "#777777", 14),
      D("⌫", Ce, o.fg, 14),
      ct("↗", "arrow"),
      ct("✎", "stylus"),
      ct("✐", "draw"),
      ct("╱", "line"),
      ct("▭", "rectangle"),
      ct("◯", "ellipse"),
      ct("✘", "eraser"),
      ...Yt.map(
        (u, b) => v.button({
          label: "",
          variant: "ghost",
          children: [v.circle({
            diameter: b === kt.value ? 14 : 11,
            fill: u,
            stroke: b === kt.value ? o.fg : u,
            strokeWidth: 1
          })],
          onPress: () => {
            kt.value = b;
          }
        })
      ),
      D("W", () => {
        lt.value = "white";
      }, lt.value === "white" ? "#ed153d" : o.fg, 12),
      D("B", () => {
        lt.value = "black";
      }, lt.value === "black" ? "#ed153d" : o.fg, 12),
      v.slider({
        value: (at.value - 1) / 9,
        label: "width",
        onChange: (u) => {
          const b = u;
          typeof b.value == "number" && (at.value = Math.max(1, Math.min(10, Math.round((1 + b.value * 9) * 2) / 2)));
        }
      }),
      D("—", () => {
        rt.value = "solid";
      }, rt.value === "solid" ? "#ed153d" : o.fg, 14),
      D("╌", () => {
        rt.value = "dashed";
      }, rt.value === "dashed" ? "#ed153d" : o.fg, 14),
      D("…", () => {
        rt.value = "dotted";
      }, rt.value === "dotted" ? "#ed153d" : o.fg, 14),
      D("×", () => {
        U.value = !1;
      }, o.fg, 16)
    ]), qe = {
      children: V,
      background: lt.value ?? o.bg,
      offsetX: g.offsetX,
      offsetY: g.offsetY,
      scale: g.scale,
      onPointer: An,
      onWheel: (u) => {
        const b = u;
        if (!b || typeof b.deltaY != "number") return;
        const B = g.scale, Z = Math.min(4, Math.max(0.2, B * Math.exp(b.deltaY * 15e-4)));
        if (Math.abs(Z - B) < 1e-4) return;
        const H = typeof b.x == "number" ? b.x : 0, nt = typeof b.y == "number" ? b.y : 0, ht = g.offsetX + H * B, Zt = g.offsetY + nt * B;
        g.scale = Z, g.offsetX = ht - H * Z, g.offsetY = Zt - nt * Z, w.value += 1;
      },
      onMeasure: (u) => {
        const b = u;
        if (!b || typeof b != "object" || !b.measurements) return;
        let B = !1;
        for (const Z of Object.keys(b.measurements)) {
          const H = b.measurements[Z];
          if (!H || typeof H.width != "number") continue;
          const nt = Z.startsWith("node-") ? Z.slice(5) : Z, ht = d[nt];
          (!ht || Math.abs(ht.width - H.width) > 0.5 || Math.abs(ht.height - H.height) > 0.5) && (d[nt] = { width: H.width, height: H.height }, B = !0);
        }
        B && (p.value += 1);
      },
      onViewport: (u) => {
        const b = u;
        b && typeof b.offsetX == "number" && (g.offsetX = b.offsetX, g.offsetY = b.offsetY ?? g.offsetY, g.scale = b.scale ?? g.scale);
      }
    };
    ve && (qe.panEnabled = !U.value);
    const Cn = v.scroll(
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
        ...Ui.map(
          ([u, b]) => v.row({ gap: 12 }, [
            v.text({ content: u, color: o.fg, size: 12 }),
            v.text({ content: b, color: o.fg, size: 12 })
          ])
        )
      ])
    );
    return tt.value ? Cn : v.overlay([
      v.scroll(v.canvas(qe)),
      v.align({ alignment: "bottom-trailing", child: Pn }),
      v.align({ alignment: "leading", child: En }),
      v.align({ alignment: "bottom-leading", child: $n }),
      ...U.value ? [v.align({ alignment: "bottom", child: Tn })] : []
    ]);
  });
});
export {
  Ki as run
};
