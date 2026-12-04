const Ie = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class K extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const _n = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function l(t) {
  throw new K(t);
}
function R(t) {
  let e = 0;
  for (const n of t) {
    const i = n.codePointAt(0);
    i >= 55296 && i <= 57343 && l("Invalid_request"), e += i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
  }
  return e;
}
function E(t) {
  let e = 0, n = 0;
  const i = /* @__PURE__ */ new Set();
  function s(o) {
    const c = R(o);
    return n += c, (c > 32768 || n > 65536) && l("Resource_limit"), o;
  }
  function r(o, c) {
    if ((++e > 4096 || c > 16 || (n += 16) > 65536) && l("Resource_limit"), o === null) return null;
    if (typeof o == "boolean") return o;
    if (typeof o == "string") return s(o);
    if (typeof o == "number")
      return Number.isFinite(o) || l("Invalid_request"), o;
    (typeof o != "object" || i.has(o)) && l("Invalid_request");
    const u = Array.isArray(o), f = Object.getPrototypeOf(o);
    (u ? f !== Array.prototype : f !== Object.prototype && f !== null) && l("Invalid_request"), i.add(o);
    try {
      const d = Object.getOwnPropertyDescriptors(o);
      if (Reflect.ownKeys(d).some((m) => typeof m != "string") && l("Invalid_request"), u)
        return o.length > 4096 && l("Resource_limit"), Object.keys(d).length !== o.length + 1 && l("Invalid_request"), Array.from({ length: o.length }, (m, I) => {
          const A = d[String(I)];
          return (!A || !("value" in A)) && l("Invalid_request"), r(A.value, c + 1);
        });
      const p = /* @__PURE__ */ Object.create(null);
      for (const m of Object.keys(d)) {
        const I = d[m];
        "value" in I || l("Invalid_request"), p[s(m)] = r(I.value, c + 1);
      }
      return p;
    } finally {
      i.delete(o);
    }
  }
  return r(t, 0);
}
function S(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && l("Invalid_request"), t;
  if (typeof t == "string")
    return E(t), t.length || l("Invalid_request"), t;
  const e = E(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && l("Invalid_request"), { uuid: e.uuid };
}
function Ee(t) {
  if (t === void 0) return !1;
  const e = E(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && l("Invalid_request"), e.includeChildren === !0;
}
function yn(t) {
  typeof t != "string" && l("Invalid_request"), E(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || l("Invalid_request"), e;
}
function Y(t) {
  return new Proxy(Object.freeze(t), {
    get(e, n, i) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(e, n) && l("Unsupported"), Reflect.get(e, n, i);
    }
  });
}
function Wt(t) {
  const e = E(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
  for (const [n, i] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(n) && l("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && l("Invalid_request") : (!["before", "sibling", "start", "end"].includes(n) || typeof i != "boolean") && l("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && l("Invalid_request"), e;
}
function gt(t, e = !1) {
  const n = E(t);
  (!n || typeof n != "object" || Array.isArray(n)) && l("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && l("Resource_limit");
  for (const [s, r] of i)
    jt(s), r === null ? e || l("Invalid_request") : typeof r != "string" && typeof r != "number" && typeof r != "boolean" && l("Unsupported");
  return Object.fromEntries(i);
}
function gn(t) {
  const e = E(t);
  (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
  for (const [n, i] of Object.entries(e))
    (n === "uuid" || n === "customUUID") && l("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && l("Invalid_request"), n === "keepUUID" && i && l("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function mn(t) {
  const e = E(t);
  let n = 0, i = 0;
  const s = (r) => {
    ++n > 32 && l("Resource_limit"), (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request");
    for (const c of Object.keys(r))
      (c === "uuid" || c === "customUUID") && l("Unsupported"), ["content", "properties", "children"].includes(c) || l("Invalid_request");
    typeof r.content != "string" && l("Invalid_request");
    const o = gt(
      "properties" in r ? r.properties : {}
    );
    return i += Object.keys(o).length, i > 32 && l("Resource_limit"), "children" in r && !Array.isArray(r.children) && l("Invalid_request"), {
      content: tt(r.content),
      properties: o,
      children: Array.isArray(r.children) ? r.children.map(s) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(s);
}
function Se(t) {
  const e = E(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "properties")) && l("Invalid_request"), gt("properties" in e ? e.properties : {});
}
function jt(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && l("Invalid_request"), R(t) > 64 && l("Resource_limit"), t;
}
function tt(t) {
  return typeof t != "string" && l("Invalid_request"), E(t);
}
function bn(t, e, n = !1) {
  if (t === void 0) return;
  const i = E(t);
  (!i || typeof i != "object" || Array.isArray(i)) && l("Invalid_request");
  for (const [s, r] of Object.entries(i))
    e.includes(s) || l("Invalid_request"), n && typeof r != "boolean" && l("Invalid_request"), (!n || r !== !1) && l("Unsupported");
}
function xn(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || l("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > Ie.length || e.some((n) => !Ie.includes(n)) || new Set(e).size !== e.length) && l("Invalid_request"), Y({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let mt = null, Nt = null, Zt = !1, it = !1;
const st = /* @__PURE__ */ new Set(), Qt = [], Bt = [];
let Jt = 0;
function se(t) {
  return st.add(t), Promise.prototype.then.call(
    t,
    () => st.delete(t),
    () => st.delete(t)
  ), t;
}
class vn extends Promise {
  then(e, n) {
    return se(super.then(e, n));
  }
}
function y(t) {
  if (!mt) return Promise.reject(new K("Invalid_request"));
  const e = t(mt).catch((n) => {
    throw typeof n == "string" && _n.has(n) ? new K(n) : n;
  });
  return se(e);
}
function kn(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new K("Unsupported")) : Zt ? t === void 0 ? Promise.resolve() : Promise.reject(new K("Unsupported")) : new vn(
    (e, n) => Qt.push({ callback: t, resolve: e, reject: n })
  );
}
function ht(t, e) {
  const n = e.map((i) => {
    if (i instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(i, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && l("Invalid_request"), s.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(E(i));
  }).join(" ");
  Jt += R(n), (Jt > 8192 || Bt.length >= 32) && l("Resource_limit"), Bt.push({ level: t, text: n });
}
function Ae(t, ...e) {
  (typeof t != "string" || !t.length) && l("Invalid_request");
  const n = E({ query: t, inputs: e });
  return y(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const Xe = /* @__PURE__ */ new Map(), Pe = /* @__PURE__ */ new Map();
function wn(t) {
  return y(
    (e) => e.allocateCallback(
      (n, i) => bt(n, async () => (await t(i ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && l("Invalid_request"), e.slot));
}
function In(t, e, n) {
  n.set(t, e);
  let i = Pe.get(t);
  return i || (i = wn((s) => {
    const r = Xe.get(t);
    if (r) return r(s);
  }), Pe.set(t, i)), i;
}
function re(t) {
  for (const [e, n] of t) Xe.set(e, n);
}
async function ut(t, e, n, i) {
  if (e > 64 && l("Resource_limit"), t !== null && typeof t == "object" && oe.has(t))
    return ut(t.value, e, n, i);
  if (typeof t == "function")
    return { slot: await In(n.join("/"), t, i) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return R(t) > 65536 && l("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || l("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && l("Resource_limit");
    const s = [];
    for (let r = 0; r < t.length; r++)
      s.push(await ut(t[r], e + 1, [...n, String(r)], i));
    return s;
  }
  if (typeof t == "object") {
    const s = Object.getPrototypeOf(t);
    s !== Object.prototype && s !== null && l("Invalid_request");
    const r = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t))
      R(o) > 128 && l("Resource_limit"), r[o] = await ut(
        t[o],
        e + 1,
        [...n, o],
        i
      );
    return r;
  }
  l("Invalid_request");
}
const te = /* @__PURE__ */ new Map();
let Gt = !1;
function En() {
  if (Gt || te.size === 0) return;
  Gt = !0;
  const t = Promise.resolve().then(async () => {
    Gt = !1;
    for (const [e, n] of te)
      try {
        const i = /* @__PURE__ */ new Map(), s = await ut(await n(), 0, [e], i);
        await y((r) => r.setUiTree(e, s)), re(i);
      } catch (i) {
        if (i instanceof K && i.code === "Invalid_request")
          return;
        ht("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  se(t);
}
const oe = /* @__PURE__ */ new WeakSet();
function Sn(t) {
  let e = t;
  const n = {
    get value() {
      return e;
    },
    set value(i) {
      Object.is(i, e) || (e = i, En());
    }
  };
  return oe.add(n), n;
}
function An(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && l("Invalid_request"), R(t) > 64 && l("Resource_limit"), t;
}
function B(t, e, n) {
  for (const i of Object.keys(t))
    e.includes(i) || l("Invalid_request");
  typeof n != "string" && l("Invalid_request");
}
function M(t, e) {
  return Object.freeze({ type: t, ...e });
}
const g = Y({
  text(t) {
    return typeof t == "string" ? M("text", { content: t }) : (B(t, ["content", "size", "weight", "color", "mono", "align"], "text"), M("text", t));
  },
  button(t) {
    return B(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && l("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && l("Invalid_request"), M("button", t);
  },
  input(t) {
    return B(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && l("Invalid_request"), M("text-input", t);
  },
  checkbox(t) {
    return B(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && l("Invalid_request"), M("checkbox", t);
  },
  link(t) {
    return B(t, ["label", "url"], "link"), M("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? M("column", { children: t }) : (B(t, ["gap", "padding", "cross", "background", "children"], "column"), M("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? M("row", { children: t }) : (B(t, ["gap", "padding", "cross", "background", "children"], "row"), M("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return M("grid", { columns: 1, children: t });
    B(t, ["columns", "gap", "padding", "children"], "grid");
    const n = t.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && oe.has(n)) && l("Invalid_request"), M("grid", { ...t, children: e ?? t.children });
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
    return Array.isArray(t) ? M("canvas", { children: t }) : (B(t, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function" || t.onWheel !== void 0 && typeof t.onWheel != "function" || t.onMeasure !== void 0 && typeof t.onMeasure != "function" || t.panEnabled !== void 0 && typeof t.panEnabled != "boolean") && l("Invalid_request"), M("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return B(t, ["key", "x", "y", "measure", "child"], "positioned"), t.measure !== void 0 && typeof t.measure != "boolean" && l("Invalid_request"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return B(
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
    return B(t, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image"), M("image", t);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(t) {
    return B(t, ["tex", "display"], "math"), M("math", t);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return B(t, ["uuid", "editable"], "block"), M("block", t);
  }
});
function Yt(t, e, n) {
  if (!it) return Promise.reject(new K("Unsupported"));
  typeof n != "function" && l("Invalid_request");
  const i = E(e);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && l("Invalid_request"), t === "shortcut" && typeof i.binding != "string" && l("Invalid_request");
  const s = {
    kind: t,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (s.icon = i.icon), typeof i.binding == "string" && (s.binding = i.binding), y(
    (r) => r.registerChrome(
      E(s),
      (o) => bt(o, async () => (await n(), []))
    )
  );
}
function $e(t) {
  const e = E(t);
  (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
  const n = e.kind, i = Object.keys(e);
  if (n === "page") {
    const s = e.title, r = e.uuid;
    if (typeof s == "string" && s.length > 0 && i.length === 2)
      return { kind: n, title: s };
    if (typeof r == "string" && i.length === 2) return { kind: n, uuid: r };
    l("Invalid_request");
  }
  if (n === "block") {
    const s = e.uuid;
    if (typeof s == "string" && i.length === 2) return { kind: n, uuid: s };
    l("Invalid_request");
  }
  if (n === "journal") {
    const s = e.date;
    if (typeof s == "string" && i.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(s))
      return { kind: n, date: s };
    l("Invalid_request");
  }
  l("Invalid_request");
}
const Me = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, Te = { settings: !1, theme: !1, graph: !1, key: !1 };
function Ot(t, e) {
  return typeof e != "function" && l("Invalid_request"), Me[t].push(e), Te[t] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      t,
      (i, s) => bt(i, async () => {
        const r = E(s);
        for (const o of Me[t]) await o(r);
        return [];
      })
    )
  ).then(() => {
    Te[t] = !0;
  });
}
async function Ce(t, e, n) {
  typeof n != "function" && l("Invalid_request");
  const i = E(e), s = ["key", "title", "width", "height"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((f) => !s.includes(f)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1)) && l("Invalid_request"), (R(i.key) > 64 || R(i.title) > 128) && l("Resource_limit");
  const r = i.key, o = { key: r, title: i.title, kind: t };
  typeof i.width == "number" && (o.width = i.width), typeof i.height == "number" && (o.height = i.height), await y((f) => f.registerSurface(o)), te.set(r, n);
  const c = /* @__PURE__ */ new Map(), u = await ut(await n(), 0, [r], c);
  await y((f) => f.setUiTree(r, u)), re(c);
}
const v = Y({
  ready: kn,
  get baseInfo() {
    return Nt || l("Invalid_request"), Nt;
  },
  Editor: Y({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && l("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await y((n) => n.setBulletThreading(e));
    },
    insertBatchBlock(t, e, n = {}) {
      const i = S(t), s = mn(e), r = gn(n);
      return y((o) => o.insertBatchBlock(i, s, r));
    },
    prependBlockInPage(t, e, n = {}) {
      const i = S(t), s = tt(e), r = Se(n);
      return y(
        (o) => o.insertPageBlock(i, s, "prepend", r)
      );
    },
    appendBlockInPage(t, e, n = {}) {
      const i = S(t), s = tt(e), r = Se(n);
      return y(
        (o) => o.insertPageBlock(i, s, "append", r)
      );
    },
    patchBlockProperties(t, e) {
      const n = S(t), i = gt(e, !0);
      return y((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const n = S(t), i = gt(e);
      return y((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(t, e, n = {}) {
      const i = S(t), s = tt(e), r = E(n);
      (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request");
      const { properties: o = {}, ...c } = r, u = gt(o), f = Wt(c);
      return y(
        (d) => d.createBlockWithProperties(i, s, f, u)
      );
    },
    getCurrentPageBlocksTree() {
      return y((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return y((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const n = S(t), i = yn(e);
      return y((s) => s.getBlockProperty(n, i));
    },
    getPageProperties(t) {
      const e = S(t);
      return y((n) => n.getPageProperties(e));
    },
    getTodayPage() {
      return y((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && l("Unsupported"), y((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = S(t);
      return y((n) => n.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = S(t);
      return y((n) => n.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = S(t);
      return y((n) => n.removeBlock(e));
    },
    moveBlock(t, e, n = {}) {
      const i = S(t), s = S(e), r = E(n);
      return (!r || typeof r != "object" || Array.isArray(r) || Object.entries(r).some(
        ([o, c]) => !["before", "children"].includes(o) || typeof c != "boolean"
      ) || r.before && r.children) && l("Invalid_request"), y((o) => o.moveBlock(i, s, r));
    },
    createPage(t, e, n = {}) {
      const i = tt(t), s = E(n);
      if (i.trim() || l("Invalid_request"), e !== void 0) {
        const r = E(e);
        (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request"), Object.keys(r).length && l("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && l("Invalid_request");
      for (const [r, o] of Object.entries(s))
        r === "customUUID" ? (typeof o != "string" && l("Invalid_request"), Wt({ customUUID: o })) : r === "redirect" ? o !== !1 && l("Unsupported") : ["journal", "class", "schema"].includes(r) ? l("Unsupported") : l("Invalid_request");
      return y((r) => r.createPage(i, s));
    },
    renamePage(t, e) {
      const n = S(t), i = tt(e);
      return i.trim() || l("Invalid_request"), y((s) => s.renamePage(n, i));
    },
    deletePage(t) {
      const e = S(t);
      return y((n) => n.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = S(t);
      return y((n) => n.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = S(t);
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
      const n = Ee(e), i = S(t);
      return y(
        (s) => n ? s.getBlockTree(i) : s.getBlock(i)
      );
    },
    getPage(t, e) {
      Ee(e) && l("Unsupported");
      const n = S(t);
      return y((i) => i.getPage(n));
    },
    getBlockProperties(t) {
      const e = S(t);
      return y((n) => n.getBlockProperties(e));
    },
    insertBlock(t, e, n) {
      const i = S(t), s = tt(e), r = Wt(n);
      return y((o) => o.insertBlock(i, s, r));
    },
    updateBlock(t, e, n = {}) {
      const i = S(t), s = tt(e), r = E(n);
      (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request");
      for (const c of Object.keys(r))
        c === "schema" && l("Unsupported"), c !== "properties" && l("Invalid_request");
      const o = "properties" in r ? r.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && l("Invalid_request"), Object.keys(o).length > 32 && l("Resource_limit");
      for (const [c, u] of Object.entries(o))
        jt(c), u !== null && !["string", "number", "boolean"].includes(typeof u) && l("Unsupported");
      return y(
        (c) => c.updateBlock(
          i,
          s,
          o
        )
      );
    },
    upsertBlockProperty(t, e, n, i) {
      const s = S(t), r = jt(e), o = E(n);
      return o === null && l("Invalid_request"), typeof o != "string" && typeof o != "number" && typeof o != "boolean" && l("Unsupported"), bn(i, ["reset", "entityId"], !0), y((c) => c.upsertBlockProperty(s, r, o));
    },
    removeBlockProperty(t, e) {
      const n = S(t), i = jt(e);
      return y((s) => s.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(t) {
      const e = S(t);
      return y((n) => n.getPageLinkedReferences(e));
    }
  }),
  DB: Y({
    q: Ae,
    datascriptQuery: Ae
  }),
  state: Sn,
  ui: g,
  useSettingsSchema(t) {
    if (!it) return Promise.reject(new K("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && l("Invalid_request");
    const e = t.map((n) => {
      const i = E(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && l("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && l("Invalid_request"), i;
    });
    return y((n) => n.useSettingsSchema(e));
  },
  Settings: Y({
    async all() {
      const t = await y((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && l("Invalid_request"), t;
    },
    async get(t) {
      const e = await y((i) => i.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
      const n = e;
      return Object.prototype.hasOwnProperty.call(n, t) ? n[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && l("Invalid_request");
      const n = E(e);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && l("Unsupported"), y((i) => i.updateSetting(t, n));
    }
  }),
  UI: Y({
    registerPanel(t) {
      if (!it) return Promise.reject(new K("Unsupported"));
      const e = E(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && l("Invalid_request"), (R(e.key) > 64 || R(e.title) > 128) && l("Resource_limit");
      const n = { key: e.key, title: e.title };
      return y((i) => i.registerSurface(n));
    },
    async setTree(t, e) {
      const n = An(t), i = /* @__PURE__ */ new Map(), s = await ut(e, 0, [n], i);
      await y((r) => r.setUiTree(n, s)), re(i);
    },
    async panel(t, e) {
      return Ce("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return Ce("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && l("Invalid_request"), await y((n) => n.setSurfaceVisible(t, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(t) {
      return Ot("key", t);
    }
  }),
  App: Y({
    navigate(t) {
      return y((e) => e.navigate($e(t)));
    },
    openInSidebar(t) {
      return y((e) => e.openInSidebar($e(t)));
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
      return Yt("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return Yt("shortcut", t, e);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(t, e) {
      return Yt("command-palette", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return Ot("settings", t);
    },
    onThemeModeChanged(t) {
      return Ot("theme", t);
    },
    onGraphChanged(t) {
      return Ot("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const t = E(await y((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && l("Invalid_request"), t;
    }
  }),
  Commands: Y({
    registerEditorCommand(t, e) {
      if (!it) return Promise.reject(new K("Unsupported"));
      typeof e != "function" && l("Invalid_request");
      const n = E(t);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((s) => {
        const r = s.codePointAt(0);
        return r < 32 || r >= 127 && r <= 159;
      })) && l("Invalid_request"), (R(n.key) > 64 || R(n.label) > 128) && l("Resource_limit");
      const i = { key: n.key, label: n.label };
      return y(
        (s) => s.registerEditorCommand(
          i,
          (r) => bt(r, async () => {
            const o = await e();
            return E(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: v });
Object.defineProperty(globalThis, "console", {
  value: Y({
    log: (...t) => ht("info", t),
    info: (...t) => ht("info", t),
    warn: (...t) => ht("warn", t),
    error: (...t) => ht("error", t),
    debug: (...t) => ht("debug", t)
  })
});
async function bt(t, e) {
  mt && l("Invalid_request"), mt = t;
  try {
    const n = await e();
    for (; st.size; ) await Promise.all([...st]);
    return n;
  } finally {
    try {
      for (; Bt.length; ) {
        const n = Bt.shift();
        await y((i) => i.log(n.level, n.text));
      }
      Jt = 0;
    } finally {
      mt = null;
    }
  }
}
async function Ti(t) {
  if (it && l("Invalid_request"), Zt) return [];
  it = !0;
  try {
    return await bt(t, async () => {
      Nt = xn(await y((n) => n.getPluginInfo())), Zt = !0;
      const e = [];
      for (const n of Qt.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(Nt);
            return n.resolve(), i;
          }).then(
            () => n.resolve(),
            (i) => {
              throw n.reject(i), i;
            }
          )
        );
      for (await Promise.all(e); st.size; ) await Promise.all([...st]);
      return [];
    });
  } catch (e) {
    for (const n of Qt.splice(0))
      n.reject(e);
    throw e;
  } finally {
    it = !1;
  }
}
function Pn(t) {
  var e = 0, n = t.children, i = n && n.length;
  if (!i) e = 1;
  else for (; --i >= 0; ) e += n[i].value;
  t.value = e;
}
function $n() {
  return this.eachAfter(Pn);
}
function Mn(t) {
  var e = this, n, i = [e], s, r, o;
  do
    for (n = i.reverse(), i = []; e = n.pop(); )
      if (t(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
        i.push(s[r]);
  while (i.length);
  return this;
}
function Tn(t) {
  for (var e = this, n = [e], i, s; e = n.pop(); )
    if (t(e), i = e.children, i) for (s = i.length - 1; s >= 0; --s)
      n.push(i[s]);
  return this;
}
function Cn(t) {
  for (var e = this, n = [e], i = [], s, r, o; e = n.pop(); )
    if (i.push(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
      n.push(s[r]);
  for (; e = i.pop(); )
    t(e);
  return this;
}
function qn(t) {
  return this.eachAfter(function(e) {
    for (var n = +t(e.data) || 0, i = e.children, s = i && i.length; --s >= 0; ) n += i[s].value;
    e.value = n;
  });
}
function On(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function jn(t) {
  for (var e = this, n = Nn(e, t), i = [e]; e !== n; )
    e = e.parent, i.push(e);
  for (var s = i.length; t !== n; )
    i.splice(s, 0, t), t = t.parent;
  return i;
}
function Nn(t, e) {
  if (t === e) return t;
  var n = t.ancestors(), i = e.ancestors(), s = null;
  for (t = n.pop(), e = i.pop(); t === e; )
    s = t, t = n.pop(), e = i.pop();
  return s;
}
function Bn() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function zn() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function Rn() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function Un() {
  var t = this, e = [];
  return t.each(function(n) {
    n !== t && e.push({ source: n.parent, target: n });
  }), e;
}
function ae(t, e) {
  var n = new zt(t), i = +t.value && (n.value = t.value), s, r = [n], o, c, u, f;
  for (e == null && (e = Ln); s = r.pop(); )
    if (i && (s.value = +s.data.value), (c = e(s.data)) && (f = c.length))
      for (s.children = new Array(f), u = f - 1; u >= 0; --u)
        r.push(o = s.children[u] = new zt(c[u])), o.parent = s, o.depth = s.depth + 1;
  return n.eachBefore(Fn);
}
function Xn() {
  return ae(this).eachBefore(Dn);
}
function Ln(t) {
  return t.children;
}
function Dn(t) {
  t.data = t.data.data;
}
function Fn(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function zt(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
zt.prototype = ae.prototype = {
  constructor: zt,
  count: $n,
  each: Mn,
  eachAfter: Cn,
  eachBefore: Tn,
  sum: qn,
  sort: On,
  path: jn,
  ancestors: Bn,
  descendants: zn,
  leaves: Rn,
  links: Un,
  copy: Xn
};
const Hn = "2.1.2", Wn = {
  version: Hn
}, { version: Gn } = Wn, Yn = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function De(t) {
  const e = Object.assign({}, Yn, t);
  function n(c) {
    const u = e[c];
    return typeof u == "function" ? u : () => u;
  }
  function i(c) {
    const u = o(r(), c, (f) => f.children);
    return u.update(), u.data;
  }
  function s() {
    const c = n("nodeSize"), u = n("spacing");
    return class Le extends ae.prototype.constructor {
      constructor(d) {
        super(d);
      }
      copy() {
        const d = o(this.constructor, this, (p) => p.children);
        return d.each((p) => p.data = p.data.data), d;
      }
      get size() {
        return c(this);
      }
      spacing(d) {
        return u(this, d);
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
        const d = this.ancestors();
        return d[d.length - 1];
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
          (d, p) => Le.maxExtents(d, p.extents),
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
      static maxExtents(d, p) {
        return {
          top: Math.min(d.top, p.top),
          bottom: Math.max(d.bottom, p.bottom),
          left: Math.min(d.left, p.left),
          right: Math.max(d.right, p.right)
        };
      }
    };
  }
  function r() {
    const c = s(), u = n("nodeSize"), f = n("spacing");
    return class extends c {
      constructor(d) {
        super(d), Object.assign(this, {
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
        return u(this.data);
      }
      spacing(d) {
        return f(this.data, d.data);
      }
      get x() {
        return this.data.x;
      }
      set x(d) {
        this.data.x = d;
      }
      get y() {
        return this.data.y;
      }
      set y(d) {
        this.data.y = d;
      }
      update() {
        return Fe(this), He(this), this;
      }
    };
  }
  function o(c, u, f) {
    const d = (p, m) => {
      const I = new c(p);
      Object.assign(I, {
        parent: m,
        depth: m === null ? 0 : m.depth + 1,
        height: 0,
        length: 1
      });
      const A = f(p) || [];
      return I.children = A.length === 0 ? null : A.map((C) => d(C, I)), I.children && Object.assign(I, I.children.reduce(
        (C, N) => ({
          height: Math.max(C.height, N.height + 1),
          length: C.length + N.length
        }),
        I
      )), I;
    };
    return d(u, null);
  }
  return Object.assign(i, {
    nodeSize(c) {
      return arguments.length ? (e.nodeSize = c, i) : e.nodeSize;
    },
    spacing(c) {
      return arguments.length ? (e.spacing = c, i) : e.spacing;
    },
    children(c) {
      return arguments.length ? (e.children = c, i) : e.children;
    },
    hierarchy(c, u) {
      const f = typeof u > "u" ? e.children : u;
      return o(s(), c, f);
    },
    dump(c) {
      const u = n("nodeSize"), f = (d) => (p) => {
        const m = d + "  ", I = d + "    ", { x: A, y: C } = p, N = u(p), T = p.children || [], q = T.length === 0 ? " " : `,${m}children: [${I}${T.map(f(I)).join(I)}${m}],${d}`;
        return `{ size: [${N.join(", ")}],${m}x: ${A}, y: ${C}${q}},`;
      };
      return f(`
`)(c);
    }
  }), i;
}
De.version = Gn;
const Fe = (t, e = 0) => (t.y = e, (t.children || []).reduce((n, i) => {
  const [s, r] = n;
  Fe(i, t.y + t.ySize);
  const o = (s === 0 ? i.lExt : i.rExt).bottom;
  s !== 0 && Vn(t, s, r);
  const c = si(o, s, r);
  return [s + 1, c];
}, [0, null]), Kn(t), ii(t), t), He = (t, e, n) => {
  typeof e > "u" && (e = -t.relX - t.prelim, n = 0);
  const i = e + t.relX;
  return t.relX = i + t.prelim - n, t.prelim = 0, t.x = n + t.relX, (t.children || []).forEach((s) => He(s, i, t.x)), t;
}, Kn = (t) => {
  (t.children || []).reduce((e, n) => {
    const [i, s] = e, r = i + n.shift, o = s + r + n.change;
    return n.relX += o, [r, o];
  }, [0, 0]);
}, Vn = (t, e, n) => {
  const i = t.children[e - 1], s = t.children[e];
  let r = i, o = i.relX, c = s, u = s.relX, f = !0;
  for (; r && c; ) {
    r.bottom > n.lowY && (n = n.next);
    const d = o + r.prelim - (u + c.prelim) + r.xSize / 2 + c.xSize / 2 + r.spacing(c);
    (d > 0 || d < 0 && f) && (u += d, Zn(s, d), Qn(t, e, n.index, d)), f = !1;
    const p = r.bottom, m = c.bottom;
    p <= m && (r = ti(r), r && (o += r.relX)), p >= m && (c = Jn(c), c && (u += c.relX));
  }
  !r && c ? ei(t, e, c, u) : r && !c && ni(t, e, r, o);
}, Zn = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, Qn = (t, e, n, i) => {
  const s = t.children[e], r = e - n;
  if (r > 1) {
    const o = i / r;
    t.children[n + 1].shift += o, s.shift -= o, s.change -= i - o;
  }
}, Jn = (t) => t.hasChildren ? t.firstChild : t.lThr, ti = (t) => t.hasChildren ? t.lastChild : t.rThr, ei = (t, e, n, i) => {
  const s = t.firstChild, r = s.lExt, o = t.children[e];
  r.lThr = n;
  const c = i - n.relX - s.lExtRelX;
  r.relX += c, r.prelim -= c, s.lExt = o.lExt, s.lExtRelX = o.lExtRelX;
}, ni = (t, e, n, i) => {
  const s = t.children[e], r = s.rExt, o = t.children[e - 1];
  r.rThr = n;
  const c = i - n.relX - s.rExtRelX;
  r.relX += c, r.prelim -= c, s.rExt = o.rExt, s.rExtRelX = o.rExtRelX;
}, ii = (t) => {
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
}, si = (t, e, n) => {
  for (; n !== null && t >= n.lowY; )
    n = n.next;
  return {
    lowY: t,
    index: e,
    next: n
  };
}, yt = Math.PI, ee = 2 * yt, nt = 1e-6, ri = ee - nt;
function We(t) {
  this._ += t[0];
  for (let e = 1, n = t.length; e < n; ++e)
    this._ += arguments[e] + t[e];
}
function oi(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return We;
  const n = 10 ** e;
  return function(i) {
    this._ += i[0];
    for (let s = 1, r = i.length; s < r; ++s)
      this._ += Math.round(arguments[s] * n) / n + i[s];
  };
}
function Ge(t, e, n, i) {
  return t === n && e === i;
}
function ai(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return Ge;
  const n = 10 ** e, i = function(s) {
    return Math.round(s * n);
  };
  return function(s, r, o, c) {
    return i(s) === i(o) && i(r) === i(c);
  };
}
class li {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? We : oi(e), this._equal = e == null ? Ge : ai(e);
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
  bezierCurveTo(e, n, i, s, r, o) {
    this._append`C${+e},${+n},${+i},${+s},${this._x1 = +r},${this._y1 = +o}`;
  }
  arcTo(e, n, i, s, r) {
    if (e = +e, n = +n, i = +i, s = +s, r = +r, r < 0) throw new Error(`negative radius: ${r}`);
    let o = this._x1, c = this._y1, u = i - e, f = s - n, d = o - e, p = c - n, m = d * d + p * p;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = n}`;
    else if (m > nt) if (!(Math.abs(p * u - f * d) > nt) || !r)
      this._append`L${this._x1 = e},${this._y1 = n}`;
    else {
      let I = i - o, A = s - c, C = u * u + f * f, N = I * I + A * A, T = Math.sqrt(C), q = Math.sqrt(m), rt = r * Math.tan((yt - Math.acos((C + m - N) / (2 * T * q))) / 2), V = rt / q, ot = rt / T;
      Math.abs(V - 1) > nt && this._append`L${e + V * d},${n + V * p}`, this._append`A${r},${r},0,0,${+(p * I > d * A)},${this._x1 = e + ot * u},${this._y1 = n + ot * f}`;
    }
  }
  arc(e, n, i, s, r, o) {
    if (e = +e, n = +n, i = +i, o = !!o, i < 0) throw new Error(`negative radius: ${i}`);
    let c = i * Math.cos(s), u = i * Math.sin(s), f = e + c, d = n + u, p = 1 ^ o, m = o ? s - r : r - s;
    if (this._x1 === null ? this._append`M${f},${d}` : (Math.abs(this._x1 - f) > nt || Math.abs(this._y1 - d) > nt) && this._append`L${f},${d}`, !!i) {
      if (m < 0 && (m = m % ee + ee), m > ri)
        this._append`A${i},${i},0,1,${p},${e - c},${n - u}A${i},${i},0,1,${p},${this._x1 = f},${this._y1 = d}`;
      else if (m > nt) {
        const I = e + i * Math.cos(r), A = n + i * Math.sin(r);
        if (m >= yt && this._equal(f, d, I, A)) {
          m /= 2;
          let C = s + m;
          this._append`A${i},${i},0,${+(m >= yt)},${p},${e + i * Math.cos(C)},${n + i * Math.sin(C)}`;
        }
        this._append`A${i},${i},0,${+(m >= yt)},${p},${this._x1 = I},${this._y1 = A}`;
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
function qe(t) {
  return function() {
    return t;
  };
}
const Oe = 1e-12;
function ci(t) {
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
  }, () => new li(e);
}
var hi = Array.prototype.slice;
function ui(t) {
  return t[0];
}
function fi(t) {
  return t[1];
}
class di {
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
function pi(t) {
  return new di(t, !0);
}
function _i(t) {
  return t.source;
}
function yi(t) {
  return t.target;
}
function gi(t) {
  let e = _i, n = yi, i = ui, s = fi, r = null, o = null, c = ci(u);
  function u() {
    let f;
    const d = hi.call(arguments), p = e.apply(this, d), m = n.apply(this, d);
    if (r == null && (o = t(f = c())), o.lineStart(), d[0] = p, o.point(+i.apply(this, d), +s.apply(this, d)), d[0] = m, o.point(+i.apply(this, d), +s.apply(this, d)), o.lineEnd(), f) return o = null, f + "" || null;
  }
  return u.source = function(f) {
    return arguments.length ? (e = f, u) : e;
  }, u.target = function(f) {
    return arguments.length ? (n = f, u) : n;
  }, u.x = function(f) {
    return arguments.length ? (i = typeof f == "function" ? f : qe(+f), u) : i;
  }, u.y = function(f) {
    return arguments.length ? (s = typeof f == "function" ? f : qe(+f), u) : s;
  }, u.context = function(f) {
    return arguments.length ? (f == null ? r = o = null : o = t(r = f), u) : r;
  }, u;
}
function mi() {
  return gi(pi);
}
function Rt() {
}
function je(t, e, n) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + n) / 6
  );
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
    this._x0 = this._x1 = this._y0 = this._y1 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 3:
        je(this, this._x1, this._y1);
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
        je(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function Ye(t, e) {
  this._basis = new le(t), this._beta = e;
}
Ye.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var t = this._x, e = this._y, n = t.length - 1;
    if (n > 0)
      for (var i = t[0], s = e[0], r = t[n] - i, o = e[n] - s, c = -1, u; ++c <= n; )
        u = c / n, this._basis.point(
          this._beta * t[c] + (1 - this._beta) * (i + u * r),
          this._beta * e[c] + (1 - this._beta) * (s + u * o)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(t, e) {
    this._x.push(+t), this._y.push(+e);
  }
};
(function t(e) {
  function n(i) {
    return e === 1 ? new le(i) : new Ye(i, e);
  }
  return n.beta = function(i) {
    return t(+i);
  }, n;
})(0.85);
function Ut(t, e, n) {
  t._context.bezierCurveTo(
    t._x1 + t._k * (t._x2 - t._x0),
    t._y1 + t._k * (t._y2 - t._y0),
    t._x2 + t._k * (t._x1 - e),
    t._y2 + t._k * (t._y1 - n),
    t._x2,
    t._y2
  );
}
function ce(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ce.prototype = {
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
        Ut(this, this._x1, this._y1);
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
        Ut(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new ce(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function he(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
he.prototype = {
  areaStart: Rt,
  areaEnd: Rt,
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
        Ut(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new he(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function ue(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ue.prototype = {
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
        Ut(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new ue(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function fe(t, e, n) {
  var i = t._x1, s = t._y1, r = t._x2, o = t._y2;
  if (t._l01_a > Oe) {
    var c = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, u = 3 * t._l01_a * (t._l01_a + t._l12_a);
    i = (i * c - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / u, s = (s * c - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / u;
  }
  if (t._l23_a > Oe) {
    var f = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, d = 3 * t._l23_a * (t._l23_a + t._l12_a);
    r = (r * f + t._x1 * t._l23_2a - e * t._l12_2a) / d, o = (o * f + t._y1 * t._l23_2a - n * t._l12_2a) / d;
  }
  t._context.bezierCurveTo(i, s, r, o, t._x2, t._y2);
}
function Ke(t, e) {
  this._context = t, this._alpha = e;
}
Ke.prototype = {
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
        fe(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Ke(i, e) : new ce(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Ve(t, e) {
  this._context = t, this._alpha = e;
}
Ve.prototype = {
  areaStart: Rt,
  areaEnd: Rt,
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
        fe(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Ve(i, e) : new he(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Ze(t, e) {
  this._context = t, this._alpha = e;
}
Ze.prototype = {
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
        fe(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Ze(i, e) : new ue(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Ne(t) {
  return t < 0 ? -1 : 1;
}
function Be(t, e, n) {
  var i = t._x1 - t._x0, s = e - t._x1, r = (t._y1 - t._y0) / (i || s < 0 && -0), o = (n - t._y1) / (s || i < 0 && -0), c = (r * s + o * i) / (i + s);
  return (Ne(r) + Ne(o)) * Math.min(Math.abs(r), Math.abs(o), 0.5 * Math.abs(c)) || 0;
}
function ze(t, e) {
  var n = t._x1 - t._x0;
  return n ? (3 * (t._y1 - t._y0) / n - e) / 2 : e;
}
function Kt(t, e, n) {
  var i = t._x0, s = t._y0, r = t._x1, o = t._y1, c = (r - i) / 3;
  t._context.bezierCurveTo(i + c, s + c * e, r - c, o - c * n, r, o);
}
function ne(t) {
  this._context = t;
}
ne.prototype = {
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
        Kt(this, this._t0, ze(this, this._t0));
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
          this._point = 3, Kt(this, ze(this, n = Be(this, t, e)), n);
          break;
        default:
          Kt(this, this._t0, n = Be(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = n;
    }
  }
};
Object.create(ne.prototype).point = function(t, e) {
  ne.prototype.point.call(this, e, t);
};
const Qe = /!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/, Je = /\$\$([^$]+?)\$\$/, tn = /(?<![$\\])\$([^$\n]+?)\$(?!\$)/, en = /\\begin\{equation\}([\s\S]*?)\\end\{equation\}/m;
function bi(t) {
  const e = Qe.exec(t);
  if (!e) return { url: null, stripped: t };
  let n = e[2];
  const i = n.toLowerCase();
  if (!/\.(png|jpe?g|webp)(\?.*)?$/.test(i)) return { url: null, stripped: t };
  if (n.indexOf("../assets/") === 0) n = "asset:" + n.substring(10);
  else if (n.indexOf("assets/") === 0) n = "asset:" + n.substring(7);
  else if (n.indexOf("https://") !== 0 && n.indexOf("http://") !== 0) return { url: null, stripped: t };
  return { url: n, stripped: t.replace(e[0], "") };
}
function xi(t) {
  const e = en.exec(t);
  if (e)
    return { tex: e[1].trim(), stripped: t.replace(e[0], ""), display: !0 };
  const n = Je.exec(t);
  if (n)
    return { tex: n[1].trim(), stripped: t.replace(n[0], ""), display: !0 };
  const i = tn.exec(t);
  return i ? { tex: i[1].trim(), stripped: t.replace(i[0], ""), display: !1 } : { tex: null, stripped: t, display: !1 };
}
function vi(t) {
  const e = t, n = e[":logseq.property.node/display-type"] ?? e.displayType;
  return typeof n == "string" ? n : null;
}
const Re = [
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
], ki = [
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
  ["d / f / t / r / a", "Draw / line / ellipse / rectangle / arrow"]
], ct = [
  { key: "light-gray", bg: "#f3f4f6", fg: "#111827" },
  { key: "light-red", bg: "#fee2e2", fg: "#7f1d1d" },
  { key: "light-blue", bg: "#dbeafe", fg: "#1e3a8a" },
  { key: "light-green", bg: "#dcfce7", fg: "#14532d" },
  { key: "light-yellow", bg: "#fef9c3", fg: "#713f12" },
  { key: "light-purple", bg: "#f3e8ff", fg: "#581c87" },
  { key: "light-pink", bg: "#fce7f3", fg: "#831843" },
  { key: "light-indigo", bg: "#e0e7ff", fg: "#312e81" },
  { key: "dark-indigo", bg: "#312e81", fg: "#e0e7ff" },
  { key: "dark-pink", bg: "#831843", fg: "#fce7f3" },
  { key: "dark-purple", bg: "#581c87", fg: "#f3e8ff" },
  { key: "dark-yellow", bg: "#713f12", fg: "#fef9c3" },
  { key: "dark-green", bg: "#14532d", fg: "#dcfce7" },
  { key: "dark-blue", bg: "#1e3a8a", fg: "#dbeafe" },
  { key: "dark-red", bg: "#7f1d1d", fg: "#fee2e2" },
  { key: "dark-gray", bg: "#111827", fg: "#f3f4f6" }
], wi = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function Ii(t) {
  const e = [...t.matchAll(wi)];
  if (e.length === 0) return t;
  let n = t;
  for (const i of e)
    try {
      const s = await v.Editor.getBlock(i[1]), r = s?.content ? de(s.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(r);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function de(t) {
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
    e = e.replace(i, (r, o) => s + String(o).trim());
  return e.startsWith("> ") && (e = e.replace(/^> /, "💬 ")), e = e.replace(/(?<!`)\{\{renderer.*?\}\}(?!`)/g, "✨ Renderer"), e = e.replace(/(?<!`)\{\{cloze\s+(.*?)\s*\}\}(?!`)/g, "$1"), e = e.replace(/\\begin\{equation\}/gm, "$$$$"), e = e.replace(/\\end\{equation\}/gm, "$$$$"), e = e.replace(/\[#[ABC]\]\s*/g, ""), e = e.replace(/^\s*[-*+]\s+/gm, ""), e = e.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2"), e = e.replace(/\[\[([^\]]*)\]\]/g, "$1"), e = e.replace(/\(\(([^)]*)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\(\([^)]*\)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\[\[[^]]*\]\]\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"), e = e.replace(/(\*\*|__)(.*?)\1/g, "$2"), e = e.replace(/(\*|_)(.*?)\1/g, "$2"), e = e.replace(/~~(.*?)~~/g, "$1"), e = e.replace(/==(.*?)==/g, "$1"), e = e.replace(/`([^`]*)`/g, "$1"), e.trim();
}
function Ei(t) {
  const e = t.content ?? "", n = t.properties;
  if (n) {
    for (const r of Object.keys(n))
      if (r.toLowerCase().indexOf("markmapdisplay") !== -1 && n[r] === "hidden")
        return !1;
  }
  if (e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const i = de(e).replace(/^[#\s]+/, "").trim(), s = Array.isArray(t.children) && t.children.length > 0;
  return i.length > 0 || s || Qe.test(e) || Je.test(e) || tn.test(e) || en.test(e);
}
async function ie(t, e = "r") {
  if (!Ei(t)) return null;
  const n = await Ii(t.content ?? ""), i = bi(n), s = xi(i.stripped), r = vi(t) === "math" && i.stripped.trim() ? { tex: i.stripped.trim(), stripped: "", display: !0 } : s, o = de(r.stripped).replace(/^[#\s]+/, "").trim(), c = t.collapsed === !0, u = [];
  if (!c && Array.isArray(t.children))
    for (let f = 0; f < t.children.length; f++) {
      const d = await ie(t.children[f], `${e}.${f}`);
      d && u.push(d);
    }
  return !o && !i.url && !r.tex && u.length === 0 ? null : {
    title: o || " ",
    imageUrl: i.url,
    mathTex: r.tex,
    mathDisplay: r.display,
    uuid: t.uuid ?? null,
    /* uuid keys are stable across relayout; anonymous nodes fall back to
       their tree path, stable as long as the structure is */
    key: t.uuid ?? `anon-${e}`,
    children: u
  };
}
function Si(t, e, n) {
  return { width: Math.min(320, Math.max(40, t.length * 7.5 + 16, e ? 116 : 0, n ? 90 : 0)), height: 28 + (e ? 108 : 0) + (n ? 34 : 0) };
}
function Ai(t, e) {
  const n = e[t.key];
  return n ? { width: n.width, height: n.height } : Si(t.title, t.imageUrl, t.mathTex);
}
function nn(t, e, n, i) {
  const { width: s, height: r } = Ai(t, i);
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
      (o, c) => nn(o, e + 1, e === 0 ? c : n, i)
    )
  };
}
const Vt = 12, Ue = 60;
function Pi(t) {
  const e = De({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (c) => [c.data.height + Vt, c.data.width + Ue],
    spacing: (c, u) => c.parent === u.parent ? 0 : Ue / 2
  }), n = e.hierarchy(t);
  e(n);
  const i = [];
  let s = 1 / 0, r = -1 / 0, o = -1 / 0;
  return n.each((c) => {
    const u = c.y, f = c.x;
    i.push({ node: c.data, cx: u, cy: f }), s = Math.min(s, f - (c.data.height + Vt) / 2), r = Math.max(r, f + (c.data.height + Vt) / 2), o = Math.max(o, u + c.data.width);
  }), { nodes: i, width: o, height: r - s };
}
const $i = mi().x((t) => t[0]).y((t) => t[1]);
function Mi(t, e, n, i) {
  const s = String($i({ source: [t, e], target: [n, i] })), r = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    s
  );
  if (!r) return [];
  const o = r.slice(1).map(Number);
  return [
    { type: "move", x: o[0] - t, y: o[1] - e },
    { type: "cubic", x1: o[2] - t, y1: o[3] - e, x2: o[4] - t, y2: o[5] - e, x: o[6] - t, y: o[7] - e }
  ];
}
v.ready(async () => {
  const t = v.state(null), e = v.state(!1), n = v.state({});
  await v.useSettingsSchema([
    {
      key: "markmapTheme",
      type: "string",
      default: "auto",
      title: "Mindmap background theme",
      description: "One of the 16 markmap background themes, or auto to follow Logseq"
    }
  ]);
  const i = v.state("light-gray"), s = v.state(!1), r = async () => {
    try {
      return (await v.App.getHostInfo()).preferences?.themeMode === "dark" ? "dark-gray" : "light-gray";
    } catch {
      return "light-gray";
    }
  }, o = async () => {
    s.value = !1, i.value = await r(), v.Settings.set("markmapTheme", "auto");
  }, c = (h) => {
    s.value = !0, i.value = h, v.Settings.set("markmapTheme", h);
  }, u = () => {
    c(ct[Math.floor(Math.random() * ct.length)].key);
  };
  v.Settings.get("markmapTheme").then(async (h) => {
    typeof h == "string" && ct.some((a) => a.key === h) ? (s.value = !0, i.value = h) : i.value = await r();
  }), v.App.onThemeModeChanged(() => {
    s.value || r().then((h) => {
      s.value || (i.value = h);
    });
  });
  const f = {}, d = v.state(0), p = { offsetX: 0, offsetY: 0, scale: 1 }, m = v.state(0), I = v.state(null);
  let A = [], C = [], N = 0, T = 0, q = 0, rt = 0;
  const V = v.state(!1), ot = ["#000000", "#ff0000", "#ff8c00", "#ffd700", "#00a000", "#0000cd", "#8b00ff", "#8b4513"], U = v.state(!1);
  let pe = !0;
  try {
    g.canvas({ panEnabled: !0, children: [] });
  } catch {
    pe = !1;
  }
  const _e = v.state("draw"), xt = v.state(0), sn = v.state(2), F = v.state([]), vt = [];
  let H = null, Xt = 0;
  const rn = (h) => {
    H && (Xt += 1, !(Xt < 6) && (Xt = 0, F.value = [...F.value]));
  }, ye = (h, a = 0) => {
    let b = a;
    for (const k of h.children)
      b = Math.max(b, ye(k, a + 1));
    return b;
  }, on = () => {
    I.value = null, A = [], C = [], N = 0;
    const h = t.value;
    rt = h ? ye(h) : 0, q = rt, T = q;
  }, ft = (h) => {
    t.value = h, on();
  };
  async function ge() {
    e.value = !0;
    try {
      const h = await v.Editor.getCurrentBlock();
      if (h?.uuid) {
        const k = await v.Editor.getBlockTree(h.uuid), w = k ? await ie(k) : null;
        ft(w), e.value = !1;
        return;
      }
      const a = await v.Editor.getCurrentPageBlocksTree(), b = [];
      for (const k of a ?? []) {
        const w = await ie(k);
        w && b.push(w);
      }
      if (b.length === 0)
        ft(null);
      else if (b.length === 1)
        ft(b[0]);
      else {
        const k = await v.Editor.getCurrentPage();
        ft({
          title: k?.name ?? "page",
          uuid: null,
          key: "virtual-root",
          children: b
        });
      }
    } catch {
      ft(null);
    }
    e.value = !1;
  }
  const kt = async () => {
    await ge(), Lt();
  };
  await v.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    kt
  ), await v.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    kt
  ), await v.App.registerCommandPalette(
    { key: "mark-map-palette", label: "Markmap: open mindmap mode" },
    kt
  ), await v.Commands.registerEditorCommand(
    { key: "markmap", label: "Markmap: open mindmap mode" },
    () => (kt(), [])
  ), v.App.onGraphChanged(() => ge());
  const dt = (h, a) => {
    if (h.key === a) return h;
    for (const b of h.children) {
      const k = dt(b, a);
      if (k) return k;
    }
    return null;
  }, pt = () => {
    const h = t.value;
    if (!h) return null;
    const a = I.value;
    return a ? dt(h, a) : h;
  }, me = (h, a) => {
    a(h);
    for (const b of h.children) me(b, a);
  }, be = (h, a) => {
    me(h, (b) => {
      delete a[b.key];
    });
  }, wt = (h) => {
    const a = { ...n.value };
    be(h, a), n.value = a;
  }, It = (h) => {
    p.scale = Math.min(4, Math.max(0.2, p.scale * h)), m.value += 1;
  }, Et = 720, St = 480;
  let X = { width: 400, height: 200 };
  const xe = () => Math.min(
    2,
    Math.max(0.2, Math.min(Et / X.width, St / X.height))
  ), Lt = () => {
    const h = xe();
    p.scale = h, p.offsetX = Math.max(8, (Et - X.width * h) / 2), p.offsetY = Math.max(8, (St - X.height * h) / 2), m.value += 1;
  }, ve = (h) => {
    const a = xe(), b = X.width >= X.height;
    p.scale = a, b ? (p.offsetX = h === "start" ? 8 : Math.max(8, Et - X.width * a - 8), p.offsetY = Math.max(8, (St - X.height * a) / 2)) : (p.offsetX = Math.max(8, (Et - X.width * a) / 2), p.offsetY = h === "start" ? 8 : Math.max(8, St - X.height * a - 8)), m.value += 1;
  }, At = (h) => {
    const a = pt();
    if (!a) return;
    const b = { ...n.value };
    be(a, b);
    const k = (w, L) => {
      L >= h && w.children.length > 0 && (b[w.key] = !0);
      for (const Q of w.children) k(Q, L + 1);
    };
    k(a, 0), n.value = b;
  }, an = (h) => {
    T = Math.max(0, h), At(T);
  }, ln = () => {
    const h = pt();
    if (!h) return;
    const a = { ...n.value }, b = (k) => {
      if (a[k.key] === !0 && k.children.length > 0)
        return delete a[k.key], !0;
      for (const w of k.children)
        if (b(w)) return !0;
      return !1;
    };
    b(h) && (n.value = a);
  }, cn = () => {
    const h = pt();
    if (!h) return;
    const a = { ...n.value }, b = (k) => {
      for (let w = k.children.length - 1; w >= 0; w--)
        if (b(k.children[w])) return !0;
      return k.children.length > 0 && a[k.key] !== !0 ? (a[k.key] = !0, !0) : !1;
    };
    b(h) && (n.value = a);
  }, hn = () => {
    const h = pt();
    if (!h || h.children.length === 0) return;
    A.push(h.key), C.push(N), N = 0;
    const a = h.children[N];
    I.value = a.key, wt(a), q = Math.max(0, q - 1), T = q;
  }, un = () => {
    if (A.length === 0 || !t.value) return;
    const h = A.pop();
    N = C.pop() ?? 0;
    const a = dt(t.value, h);
    a && (I.value = a.key, wt(a), q += 1, T = q);
  }, ke = (h) => {
    const a = t.value, b = A[A.length - 1];
    if (!a || !b) return;
    const k = dt(a, b), w = k?.children[N + h];
    !k || !w || (N += h, I.value = w.key);
  }, fn = () => {
    const h = t.value;
    h && (I.value = null, A = [], C = [], N = 0, wt(h), q = rt, T = q);
  }, dn = (h) => {
    const a = h.points;
    if (a.length < 2) return [];
    const [b, k] = a[0], [w, L] = a[a.length - 1], Q = (P, $) => [P - b, $ - k];
    if (h.mode === "draw") {
      const P = [{ type: "move", x: 0, y: 0 }];
      for (let $ = 1; $ < a.length; $++) {
        const [W, G] = Q(a[$][0], a[$][1]);
        P.push({ type: "line", x: W, y: G });
      }
      return P;
    }
    if (h.mode === "line" || h.mode === "arrow") {
      const [P, $] = Q(w, L), W = [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: P, y: $ }
      ];
      if (h.mode === "arrow") {
        const G = Math.hypot(P, $) || 1, Mt = P / G, Tt = $ / G, Ct = Math.min(14, G / 2) + h.width;
        for (const qt of [1, -1]) {
          const lt = 30 * Math.PI / 180 * qt, _ = Mt * Math.cos(lt) - Tt * Math.sin(lt), x = Mt * Math.sin(lt) + Tt * Math.cos(lt);
          W.push({ type: "move", x: P, y: $ }), W.push({ type: "line", x: P - _ * Ct, y: $ - x * Ct });
        }
      }
      return W;
    }
    const [at, Z] = Q(w, L);
    if (h.mode === "rectangle")
      return [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: at, y: 0 },
        { type: "line", x: at, y: Z },
        { type: "line", x: 0, y: Z },
        { type: "line", x: 0, y: 0 }
      ];
    const Pt = [], Dt = at / 2, Ft = Z / 2, $t = Math.abs(at) / 2, _t = Math.abs(Z) / 2, J = 32;
    for (let P = 0; P <= J; P++) {
      const $ = P / J * Math.PI * 2, W = Dt + $t * Math.cos($), G = Ft + _t * Math.sin($);
      Pt.push({ type: P === 0 ? "move" : "line", x: W, y: G });
    }
    return Pt;
  }, pn = (h) => {
    if (!U.value) return;
    const a = h;
    !a || typeof a.x != "number" || typeof a.y != "number" || (a.type === "down" ? (H = {
      mode: _e.value,
      color: ot[xt.value % ot.length],
      width: sn.value,
      points: [[a.x, a.y]]
    }, vt.length = 0) : a.type === "move" && H ? (H.points.push([a.x, a.y]), rn()) : (a.type === "up" || a.type === "cancel") && H && (H.points.push([a.x, a.y]), F.value = [...F.value, H], H = null));
  };
  v.UI.onKey((h) => {
    const a = h.key, b = h.ctrl || h.meta;
    if (b && a === "p") {
      U.value = !U.value;
      return;
    }
    if (U.value && b && !h.alt && a >= "1" && a <= "8" && a.length === 1) {
      xt.value = Number(a) - 1;
      return;
    }
    if (U.value && b && a === "z") {
      if (h.shift) {
        const w = vt.pop();
        w && (F.value = [...F.value, w]);
      } else {
        const w = [...F.value], L = w.pop();
        L && (vt.push(L), F.value = w);
      }
      return;
    }
    const k = a === "?" || h.shift && a === "/";
    if (b && a === "b") {
      o();
      return;
    }
    if (b && (a === "[" || h.code === "BracketLeft")) {
      v.App.navigateBack();
      return;
    }
    if (b && (a === "]" || h.code === "BracketRight")) {
      v.App.navigateForward();
      return;
    }
    if (!(b || h.alt) && !(V.value && !k && a !== "q" && a !== "Escape" && a !== "." && a !== ",")) {
      if (U.value) {
        const w = {
          d: "draw",
          f: "line",
          t: "ellipse",
          r: "rectangle",
          a: "arrow"
        };
        if (a === "c") {
          F.value = [], vt.length = 0;
          return;
        }
        if (w[a]) {
          _e.value = w[a];
          return;
        }
      }
      if (k)
        V.value = !V.value;
      else if (a === "q")
        v.UI.setPopupVisible("main", !1);
      else if (a !== "Escape") if (a === "`")
        u();
      else if (a === "-")
        It(0.8);
      else if (a === "=")
        It(1.25);
      else if (a === " ")
        h.shift ? ve("start") : Lt();
      else if (a === "G" && h.shift)
        ve("end");
      else if (a === "0")
        T = 0, At(0);
      else if (a >= "1" && a <= "5" && a.length === 1)
        an(Number(a));
      else if (a === "9") {
        const w = pt();
        w && wt(w), T = q;
      } else a === "h" && !h.shift ? (T > 0 && (T -= 1), At(T)) : a === "l" && !h.shift ? (T < q && (T += 1), At(T)) : a === "j" && !h.shift ? ln() : a === "k" && !h.shift ? cn() : a === "p" ? ke(-1) : a === "n" ? ke(1) : a === "b" ? un() : a === "." ? hn() : a === "," ? fn() : a === "ArrowLeft" || a === "H" && h.shift ? (p.offsetX += 100, m.value += 1) : a === "ArrowRight" || a === "L" && h.shift ? (p.offsetX -= 100, m.value += 1) : a === "ArrowUp" || a === "K" && h.shift ? (p.offsetY += 100, m.value += 1) : (a === "ArrowDown" || a === "J" && h.shift) && (p.offsetY -= 100, m.value += 1);
    }
  }), await v.UI.popup({ key: "main", title: "Markmap", width: 0.92, height: 0.9 }, () => {
    const h = t.value;
    if (!h)
      return g.column({ gap: 8, padding: 12 }, [
        g.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    m.value;
    const a = ct.find((_) => _.key === i.value) ?? ct[0], b = n.value, k = I.value ? dt(h, I.value) ?? h : h, w = /* @__PURE__ */ new Map(), L = (_) => {
      w.set(_.key, _.children.length);
      for (const x of _.children) L(x);
    };
    L(k);
    const Q = (_) => ({
      ..._,
      children: b[_.key] ? [] : _.children.map(Q)
    });
    d.value;
    const at = nn(Q(k), 0, 0, f), { nodes: Z, width: Pt, height: Dt } = Pi(at);
    X = { width: Math.max(80, Pt), height: Math.max(60, Dt) };
    const Ft = /* @__PURE__ */ new Map(), $t = /* @__PURE__ */ new Map();
    for (const _ of Z) {
      Ft.set(_.node, _);
      for (const x of _.node.children)
        Z.find((z) => z.node === x) && $t.set(x, _);
    }
    let _t = 1 / 0;
    for (const _ of Z) _t = Math.min(_t, _.cy - _.node.height / 2);
    const J = -_t + 8, P = 8, $ = [];
    for (const _ of Z) {
      const x = Re[_.node.branch % Re.length];
      _.cx + P, _.cy + J;
      const O = $t.get(_.node);
      if (O) {
        const j = O.cx + P + O.node.width, D = O.cy + J, et = _.cx + P, Ht = _.cy + J, we = Mi(j, D, et, Ht);
        we.length > 0 && $.push(
          g.path({
            key: `edge-${_.cx}-${_.cy}`,
            x: j,
            y: D,
            commands: we,
            stroke: x,
            strokeWidth: 1.5
          })
        );
      }
      if ($.push(
        g.positioned({
          key: `node-${_.node.key}`,
          x: _.cx + P,
          y: _.cy + J - _.node.height / 2,
          measure: !0,
          child: g.button({
            label: _.node.title,
            variant: "ghost",
            children: [g.column({
              gap: 4,
              padding: 0,
              children: [
                g.text({
                  content: _.node.title,
                  color: a.fg,
                  size: 13
                }),
                ..._.node.imageUrl ? [g.image({
                  url: _.node.imageUrl,
                  alt: _.node.title,
                  maxWidth: 100,
                  maxHeight: 100,
                  minWidth: 50,
                  minHeight: 50
                })] : [],
                ..._.node.mathTex ? [g.math({ tex: _.node.mathTex, display: _.node.mathDisplay })] : []
              ]
            })],
            onPress: () => {
              _.node.uuid && v.App.navigate({ kind: "block", uuid: _.node.uuid });
            }
          })
        })
      ), (w.get(_.node.key) || 0) > 0) {
        const j = _.node.key, D = b[j] === !0;
        $.push(
          g.positioned({
            key: `toggle-${j}`,
            x: _.cx + P + _.node.width + 2,
            y: _.cy + J - 9,
            child: g.button({
              label: D ? "●" : "○",
              variant: "ghost",
              onPress: () => {
                n.value = { ...n.value, [j]: !D };
              }
            })
          })
        );
      }
    }
    const W = F.value, G = H ? [...W, H] : W;
    for (let _ = 0; _ < G.length; _++) {
      const x = G[_], O = dn(x);
      O.length === 0 || x.points.length === 0 || $.push(
        g.path({
          key: `pen-${_}-${x.points.length}`,
          x: x.points[0][0],
          y: x.points[0][1],
          commands: O,
          stroke: x.color,
          strokeWidth: x.width
        })
      );
    }
    const Mt = ct.map(
      (_) => g.button({
        label: "",
        variant: "ghost",
        children: [g.text({ content: "●", color: _.bg, size: 14 })],
        onPress: () => c(_.key)
      })
    ), Tt = g.column({ gap: 0, padding: 2, background: a.bg }, [
      ...Mt,
      g.button({
        label: "",
        variant: "ghost",
        children: [g.text({ content: "🎲", color: a.fg, size: 12 })],
        onPress: () => u()
      })
    ]), Ct = g.row({ gap: 2, padding: 4, background: a.bg }, [
      g.button({
        label: "",
        variant: "ghost",
        children: [g.text({ content: "−", color: a.fg, size: 14 })],
        onPress: () => It(1 / 1.25)
      }),
      g.button({
        label: "",
        variant: "ghost",
        children: [g.text({ content: "+", color: a.fg, size: 14 })],
        onPress: () => It(1.25)
      }),
      g.button({
        label: "",
        variant: "ghost",
        children: [g.text({ content: "⤢", color: a.fg, size: 14 })],
        onPress: () => Lt()
      }),
      g.button({
        label: "",
        variant: "ghost",
        children: [g.text({ content: "✏", color: U.value ? "#d62728" : a.fg, size: 14 })],
        onPress: () => {
          U.value = !U.value;
        }
      }),
      ...U.value ? ot.map(
        (_, x) => g.button({
          label: "",
          variant: "ghost",
          children: [g.text({
            content: "●",
            color: _,
            size: x === xt.value ? 16 : 11
          })],
          onPress: () => {
            xt.value = x;
          }
        })
      ) : []
    ]), qt = {
      children: $,
      background: a.bg,
      offsetX: p.offsetX,
      offsetY: p.offsetY,
      scale: p.scale,
      onPointer: pn,
      onWheel: (_) => {
        const x = _;
        if (!x || typeof x.deltaY != "number") return;
        const O = p.scale, z = Math.min(4, Math.max(0.2, O * Math.exp(-x.deltaY * 15e-4)));
        if (Math.abs(z - O) < 1e-4) return;
        const j = typeof x.x == "number" ? x.x : 0, D = typeof x.y == "number" ? x.y : 0, et = p.offsetX + j * O, Ht = p.offsetY + D * O;
        p.scale = z, p.offsetX = et - j * z, p.offsetY = Ht - D * z, m.value += 1;
      },
      onMeasure: (_) => {
        const x = _;
        if (!x || typeof x != "object" || !x.measurements) return;
        let O = !1;
        for (const z of Object.keys(x.measurements)) {
          const j = x.measurements[z];
          if (!j || typeof j.width != "number") continue;
          const D = z.startsWith("node-") ? z.slice(5) : z, et = f[D];
          (!et || Math.abs(et.width - j.width) > 0.5 || Math.abs(et.height - j.height) > 0.5) && (f[D] = { width: j.width, height: j.height }, O = !0);
        }
        O && (d.value += 1);
      },
      onViewport: (_) => {
        const x = _;
        x && typeof x.offsetX == "number" && (p.offsetX = x.offsetX, p.offsetY = x.offsetY ?? p.offsetY, p.scale = x.scale ?? p.scale);
      }
    };
    pe && (qt.panEnabled = !U.value);
    const lt = g.scroll(
      g.column({ gap: 6, padding: 12, background: a.bg }, [
        g.row({ gap: 8 }, [
          g.text({ content: "Key bindings", color: a.fg, size: 18 }),
          g.button({
            label: "Close help",
            variant: "ghost",
            children: [g.text({ content: "×", color: a.fg, size: 16 })],
            onPress: () => {
              V.value = !1;
            }
          })
        ]),
        g.text({
          content: "Using shortcuts, you can fine-grained control the mindmap.",
          color: a.fg,
          size: 12
        }),
        ...ki.map(
          ([_, x]) => g.row({ gap: 12 }, [
            g.text({ content: _, color: a.fg, size: 12 }),
            g.text({ content: x, color: a.fg, size: 12 })
          ])
        )
      ])
    );
    return g.row({ background: a.bg }, [
      Tt,
      g.column({ background: a.bg }, [
        Ct,
        V.value ? lt : g.scroll(g.canvas(qt))
      ])
    ]);
  });
});
export {
  Ti as run
};
