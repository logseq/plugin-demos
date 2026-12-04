const dt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class A extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const Wt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function c(t) {
  throw new A(t);
}
function k(t) {
  let e = 0;
  for (const i of t) {
    const n = i.codePointAt(0);
    n >= 55296 && n <= 57343 && c("Invalid_request"), e += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return e;
}
function d(t) {
  let e = 0, i = 0;
  const n = /* @__PURE__ */ new Set();
  function r(o) {
    const a = k(o);
    return i += a, (a > 32768 || i > 65536) && c("Resource_limit"), o;
  }
  function s(o, a) {
    if ((++e > 4096 || a > 16 || (i += 16) > 65536) && c("Resource_limit"), o === null) return null;
    if (typeof o == "boolean") return o;
    if (typeof o == "string") return r(o);
    if (typeof o == "number")
      return Number.isFinite(o) || c("Invalid_request"), o;
    (typeof o != "object" || n.has(o)) && c("Invalid_request");
    const l = Array.isArray(o), u = Object.getPrototypeOf(o);
    (l ? u !== Array.prototype : u !== Object.prototype && u !== null) && c("Invalid_request"), n.add(o);
    try {
      const h = Object.getOwnPropertyDescriptors(o);
      if (Reflect.ownKeys(h).some((_) => typeof _ != "string") && c("Invalid_request"), l)
        return o.length > 4096 && c("Resource_limit"), Object.keys(h).length !== o.length + 1 && c("Invalid_request"), Array.from({ length: o.length }, (_, y) => {
          const b = h[String(y)];
          return (!b || !("value" in b)) && c("Invalid_request"), s(b.value, a + 1);
        });
      const p = /* @__PURE__ */ Object.create(null);
      for (const _ of Object.keys(h)) {
        const y = h[_];
        "value" in y || c("Invalid_request"), p[r(_)] = s(y.value, a + 1);
      }
      return p;
    } finally {
      n.delete(o);
    }
  }
  return s(t, 0);
}
function g(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && c("Invalid_request"), t;
  if (typeof t == "string")
    return d(t), t.length || c("Invalid_request"), t;
  const e = d(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && c("Invalid_request"), { uuid: e.uuid };
}
function yt(t) {
  if (t === void 0) return !1;
  const e = d(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((i) => i !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && c("Invalid_request"), e.includeChildren === !0;
}
function Ft(t) {
  typeof t != "string" && c("Invalid_request"), d(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || c("Invalid_request"), e;
}
function w(t) {
  return new Proxy(Object.freeze(t), {
    get(e, i, n) {
      if (i !== "then")
        return typeof i == "string" && !Object.prototype.hasOwnProperty.call(e, i) && c("Unsupported"), Reflect.get(e, i, n);
    }
  });
}
function G(t) {
  const e = d(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [i, n] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(i) && c("Unsupported"), i === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && c("Invalid_request") : (!["before", "sibling", "start", "end"].includes(i) || typeof n != "boolean") && c("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && c("Invalid_request"), e;
}
function N(t, e = !1) {
  const i = d(t);
  (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
  const n = Object.entries(i);
  n.length > 32 && c("Resource_limit");
  for (const [r, s] of n)
    X(r), s === null ? e || c("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && c("Unsupported");
  return Object.fromEntries(n);
}
function Gt(t) {
  const e = d(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [i, n] of Object.entries(e))
    (i === "uuid" || i === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(i) || typeof n != "boolean") && c("Invalid_request"), i === "keepUUID" && n && c("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function Vt(t) {
  const e = d(t);
  let i = 0, n = 0;
  const r = (s) => {
    ++i > 32 && c("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
    for (const a of Object.keys(s))
      (a === "uuid" || a === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(a) || c("Invalid_request");
    typeof s.content != "string" && c("Invalid_request");
    const o = N(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(o).length, n > 32 && c("Resource_limit"), "children" in s && !Array.isArray(s.children) && c("Invalid_request"), {
      content: $(s.content),
      properties: o,
      children: Array.isArray(s.children) ? s.children.map(r) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(r);
}
function gt(t) {
  const e = d(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((i) => i !== "properties")) && c("Invalid_request"), N("properties" in e ? e.properties : {});
}
function X(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && c("Invalid_request"), k(t) > 64 && c("Resource_limit"), t;
}
function $(t) {
  return typeof t != "string" && c("Invalid_request"), d(t);
}
function Qt(t, e, i = !1) {
  if (t === void 0) return;
  const n = d(t);
  (!n || typeof n != "object" || Array.isArray(n)) && c("Invalid_request");
  for (const [r, s] of Object.entries(n))
    e.includes(r) || c("Invalid_request"), i && typeof s != "boolean" && c("Invalid_request"), (!i || s !== !1) && c("Unsupported");
}
function Yt(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || c("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > dt.length || e.some((i) => !dt.includes(i)) || new Set(e).size !== e.length) && c("Invalid_request"), w({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let R = null, D = null, J = !1, C = !1;
const E = /* @__PURE__ */ new Set(), tt = [], L = [];
let et = 0;
function st(t) {
  return E.add(t), Promise.prototype.then.call(
    t,
    () => E.delete(t),
    () => E.delete(t)
  ), t;
}
class Kt extends Promise {
  then(e, i) {
    return st(super.then(e, i));
  }
}
function f(t) {
  if (!R) return Promise.reject(new A("Invalid_request"));
  const e = t(R).catch((i) => {
    throw typeof i == "string" && Wt.has(i) ? new A(i) : i;
  });
  return st(e);
}
function Jt(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new A("Unsupported")) : J ? t === void 0 ? Promise.resolve() : Promise.reject(new A("Unsupported")) : new Kt(
    (e, i) => tt.push({ callback: t, resolve: e, reject: i })
  );
}
function T(t, e) {
  const i = e.map((n) => {
    if (n instanceof Error) {
      const r = Object.getOwnPropertyDescriptor(n, "message");
      return r ? ((!("value" in r) || typeof r.value != "string") && c("Invalid_request"), r.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(d(n));
  }).join(" ");
  et += k(i), (et > 8192 || L.length >= 32) && c("Resource_limit"), L.push({ level: t, text: i });
}
function bt(t, ...e) {
  (typeof t != "string" || !t.length) && c("Invalid_request");
  const i = d({ query: t, inputs: e });
  return f(
    (n) => n.datascriptQuery(i.query, i.inputs)
  );
}
const Ot = /* @__PURE__ */ new Map(), xt = /* @__PURE__ */ new Map();
function te(t) {
  return f(
    (e) => e.allocateCallback(
      (i, n) => U(i, async () => (await t(n ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && c("Invalid_request"), e.slot));
}
function ee(t, e, i) {
  i.set(t, e);
  let n = xt.get(t);
  return n || (n = te((r) => {
    const s = Ot.get(t);
    if (s) return s(r);
  }), xt.set(t, n)), n;
}
function ot(t) {
  for (const [e, i] of t) Ot.set(e, i);
}
async function B(t, e, i, n) {
  if (e > 64 && c("Resource_limit"), t !== null && typeof t == "object" && ct.has(t))
    return B(t.value, e, i, n);
  if (typeof t == "function")
    return { slot: await ee(i.join("/"), t, n) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return k(t) > 65536 && c("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || c("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && c("Resource_limit");
    const r = [];
    for (let s = 0; s < t.length; s++)
      r.push(await B(t[s], e + 1, [...i, String(s)], n));
    return r;
  }
  if (typeof t == "object") {
    const r = Object.getPrototypeOf(t);
    r !== Object.prototype && r !== null && c("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t))
      k(o) > 128 && c("Resource_limit"), s[o] = await B(
        t[o],
        e + 1,
        [...i, o],
        n
      );
    return s;
  }
  c("Invalid_request");
}
const it = /* @__PURE__ */ new Map();
let V = !1;
function ie() {
  if (V || it.size === 0) return;
  V = !0;
  const t = Promise.resolve().then(async () => {
    V = !1;
    for (const [e, i] of it)
      try {
        const n = /* @__PURE__ */ new Map(), r = await B(await i(), 0, [e], n);
        await f((s) => s.setUiTree(e, r)), ot(n);
      } catch (n) {
        if (n instanceof A && n.code === "Invalid_request")
          return;
        T("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  st(t);
}
const ct = /* @__PURE__ */ new WeakSet();
function ne(t) {
  let e = t;
  const i = {
    get value() {
      return e;
    },
    set value(n) {
      Object.is(n, e) || (e = n, ie());
    }
  };
  return ct.add(i), i;
}
function re(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request"), k(t) > 64 && c("Resource_limit"), t;
}
function v(t, e, i) {
  for (const n of Object.keys(t))
    e.includes(n) || c("Invalid_request");
  typeof i != "string" && c("Invalid_request");
}
function x(t, e) {
  return Object.freeze({ type: t, ...e });
}
const P = w({
  text(t) {
    return typeof t == "string" ? x("text", { content: t }) : (v(t, ["content", "size", "weight", "color", "mono", "align"], "text"), x("text", t));
  },
  button(t) {
    return v(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && c("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && c("Invalid_request"), x("button", t);
  },
  input(t) {
    return v(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && c("Invalid_request"), x("text-input", t);
  },
  checkbox(t) {
    return v(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && c("Invalid_request"), x("checkbox", t);
  },
  link(t) {
    return v(t, ["label", "url"], "link"), x("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? x("column", { children: t }) : (v(t, ["gap", "padding", "cross", "children"], "column"), x("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? x("row", { children: t }) : (v(t, ["gap", "padding", "cross", "children"], "row"), x("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return x("grid", { columns: 1, children: t });
    v(t, ["columns", "gap", "padding", "children"], "grid");
    const i = t.columns;
    return typeof i != "number" && !(i !== null && typeof i == "object" && ct.has(i)) && c("Invalid_request"), x("grid", { ...t, children: e ?? t.children });
  },
  scroll(t) {
    return x("scroll", { child: t });
  },
  divider() {
    return x("divider", {});
  },
  spacer(t) {
    return x("spacer", t === void 0 ? {} : { size: t });
  },
  progress(t) {
    return x("progress", { value: t });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(t, e) {
    return Array.isArray(t) ? x("canvas", { children: t }) : (v(t, ["children", "onViewport"], "canvas"), t.onViewport !== void 0 && typeof t.onViewport != "function" && c("Invalid_request"), x("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return v(t, ["key", "x", "y", "child"], "positioned"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return v(
      t,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...t });
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return v(t, ["uuid", "editable"], "block"), x("block", t);
  }
});
function mt(t, e, i) {
  if (!C) return Promise.reject(new A("Unsupported"));
  typeof i != "function" && c("Invalid_request");
  const n = d(e);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && c("Invalid_request"), t === "shortcut" && typeof n.binding != "string" && c("Invalid_request");
  const r = {
    kind: t,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (r.icon = n.icon), typeof n.binding == "string" && (r.binding = n.binding), f(
    (s) => s.registerChrome(
      d(r),
      (o) => U(o, async () => (await i(), []))
    )
  );
}
function vt(t) {
  const e = d(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  const i = e.kind, n = Object.keys(e);
  if (i === "page") {
    const r = e.title, s = e.uuid;
    if (typeof r == "string" && r.length > 0 && n.length === 2)
      return { kind: i, title: r };
    if (typeof s == "string" && n.length === 2) return { kind: i, uuid: s };
    c("Invalid_request");
  }
  if (i === "block") {
    const r = e.uuid;
    if (typeof r == "string" && n.length === 2) return { kind: i, uuid: r };
    c("Invalid_request");
  }
  if (i === "journal") {
    const r = e.date;
    if (typeof r == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(r))
      return { kind: i, date: r };
    c("Invalid_request");
  }
  c("Invalid_request");
}
const kt = {
  settings: [],
  theme: [],
  graph: []
}, It = { settings: !1, theme: !1, graph: !1 };
function Q(t, e) {
  return typeof e != "function" && c("Invalid_request"), kt[t].push(e), It[t] ? Promise.resolve() : f(
    (i) => i.subscribeEvent(
      t,
      (n, r) => U(n, async () => {
        const s = d(r);
        for (const o of kt[t]) await o(s);
        return [];
      })
    )
  ).then(() => {
    It[t] = !0;
  });
}
async function wt(t, e, i) {
  typeof i != "function" && c("Invalid_request");
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length) && c("Invalid_request"), (k(n.key) > 64 || k(n.title) > 128) && c("Resource_limit");
  const r = n.key, s = { key: r, title: n.title, kind: t };
  await f((l) => l.registerSurface(s)), it.set(r, i);
  const o = /* @__PURE__ */ new Map(), a = await B(await i(), 0, [r], o);
  await f((l) => l.setUiTree(r, a)), ot(o);
}
const I = w({
  ready: Jt,
  get baseInfo() {
    return D || c("Invalid_request"), D;
  },
  Editor: w({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && c("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await f((i) => i.setBulletThreading(e));
    },
    insertBatchBlock(t, e, i = {}) {
      const n = g(t), r = Vt(e), s = Gt(i);
      return f((o) => o.insertBatchBlock(n, r, s));
    },
    prependBlockInPage(t, e, i = {}) {
      const n = g(t), r = $(e), s = gt(i);
      return f(
        (o) => o.insertPageBlock(n, r, "prepend", s)
      );
    },
    appendBlockInPage(t, e, i = {}) {
      const n = g(t), r = $(e), s = gt(i);
      return f(
        (o) => o.insertPageBlock(n, r, "append", s)
      );
    },
    patchBlockProperties(t, e) {
      const i = g(t), n = N(e, !0);
      return f((r) => r.patchBlockProperties(i, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const i = g(t), n = N(e);
      return f((r) => r.patchBlockProperties(i, n)).then(
        () => {
        }
      );
    },
    createBlock(t, e, i = {}) {
      const n = g(t), r = $(e), s = d(i);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      const { properties: o = {}, ...a } = s, l = N(o), u = G(a);
      return f(
        (h) => h.createBlockWithProperties(n, r, u, l)
      );
    },
    getCurrentPageBlocksTree() {
      return f((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return f((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const i = g(t), n = Ft(e);
      return f((r) => r.getBlockProperty(i, n));
    },
    getPageProperties(t) {
      const e = g(t);
      return f((i) => i.getPageProperties(e));
    },
    getTodayPage() {
      return f((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && c("Unsupported"), f((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = g(t);
      return f((i) => i.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = g(t);
      return f((i) => i.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = g(t);
      return f((i) => i.removeBlock(e));
    },
    moveBlock(t, e, i = {}) {
      const n = g(t), r = g(e), s = d(i);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([o, a]) => !["before", "children"].includes(o) || typeof a != "boolean"
      ) || s.before && s.children) && c("Invalid_request"), f((o) => o.moveBlock(n, r, s));
    },
    createPage(t, e, i = {}) {
      const n = $(t), r = d(i);
      if (n.trim() || c("Invalid_request"), e !== void 0) {
        const s = d(e);
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Object.keys(s).length && c("Unsupported");
      }
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      for (const [s, o] of Object.entries(r))
        s === "customUUID" ? (typeof o != "string" && c("Invalid_request"), G({ customUUID: o })) : s === "redirect" ? o !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(s) ? c("Unsupported") : c("Invalid_request");
      return f((s) => s.createPage(n, r));
    },
    renamePage(t, e) {
      const i = g(t), n = $(e);
      return n.trim() || c("Invalid_request"), f((r) => r.renamePage(i, n));
    },
    deletePage(t) {
      const e = g(t);
      return f((i) => i.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = g(t);
      return f((i) => i.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = g(t);
      return f((i) => i.getSiblingBlock("next", e));
    },
    async checkEditing() {
      return (await f((t) => t.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await f((t) => t.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => f((t) => t.getCurrentBlock()),
    getCurrentPage: () => f((t) => t.getCurrentPage()),
    getBlock(t, e) {
      const i = yt(e), n = g(t);
      return f(
        (r) => i ? r.getBlockTree(n) : r.getBlock(n)
      );
    },
    getPage(t, e) {
      yt(e) && c("Unsupported");
      const i = g(t);
      return f((n) => n.getPage(i));
    },
    getBlockProperties(t) {
      const e = g(t);
      return f((i) => i.getBlockProperties(e));
    },
    insertBlock(t, e, i) {
      const n = g(t), r = $(e), s = G(i);
      return f((o) => o.insertBlock(n, r, s));
    },
    updateBlock(t, e, i = {}) {
      const n = g(t), r = $(e), s = d(i);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const a of Object.keys(s))
        a === "schema" && c("Unsupported"), a !== "properties" && c("Invalid_request");
      const o = "properties" in s ? s.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && c("Invalid_request"), Object.keys(o).length > 32 && c("Resource_limit");
      for (const [a, l] of Object.entries(o))
        X(a), l !== null && !["string", "number", "boolean"].includes(typeof l) && c("Unsupported");
      return f(
        (a) => a.updateBlock(
          n,
          r,
          o
        )
      );
    },
    upsertBlockProperty(t, e, i, n) {
      const r = g(t), s = X(e), o = d(i);
      return o === null && c("Invalid_request"), typeof o != "string" && typeof o != "number" && typeof o != "boolean" && c("Unsupported"), Qt(n, ["reset", "entityId"], !0), f((a) => a.upsertBlockProperty(r, s, o));
    },
    removeBlockProperty(t, e) {
      const i = g(t), n = X(e);
      return f((r) => r.removeBlockProperty(i, n));
    },
    getPageLinkedReferences(t) {
      const e = g(t);
      return f((i) => i.getPageLinkedReferences(e));
    }
  }),
  DB: w({
    q: bt,
    datascriptQuery: bt
  }),
  state: ne,
  ui: P,
  useSettingsSchema(t) {
    if (!C) return Promise.reject(new A("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && c("Invalid_request");
    const e = t.map((i) => {
      const n = d(i);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && c("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && c("Invalid_request"), n;
    });
    return f((i) => i.useSettingsSchema(e));
  },
  Settings: w({
    async all() {
      const t = await f((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    },
    async get(t) {
      const e = await f((n) => n.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
      const i = e;
      return Object.prototype.hasOwnProperty.call(i, t) ? i[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request");
      const i = d(e);
      return typeof i != "boolean" && typeof i != "number" && typeof i != "string" && c("Unsupported"), f((n) => n.updateSetting(t, i));
    }
  }),
  UI: w({
    registerPanel(t) {
      if (!C) return Promise.reject(new A("Unsupported"));
      const e = d(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && c("Invalid_request"), (k(e.key) > 64 || k(e.title) > 128) && c("Resource_limit");
      const i = { key: e.key, title: e.title };
      return f((n) => n.registerSurface(i));
    },
    async setTree(t, e) {
      const i = re(t), n = /* @__PURE__ */ new Map(), r = await B(e, 0, [i], n);
      await f((s) => s.setUiTree(i, r)), ot(n);
    },
    async panel(t, e) {
      return wt("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return wt("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && c("Invalid_request"), await f((i) => i.setSurfaceVisible(t, e));
    }
  }),
  App: w({
    navigate(t) {
      return f((e) => e.navigate(vt(t)));
    },
    openInSidebar(t) {
      return f((e) => e.openInSidebar(vt(t)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return mt("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return mt("shortcut", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return Q("settings", t);
    },
    onThemeModeChanged(t) {
      return Q("theme", t);
    },
    onGraphChanged(t) {
      return Q("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const t = d(await f((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    }
  }),
  Commands: w({
    registerEditorCommand(t, e) {
      if (!C) return Promise.reject(new A("Unsupported"));
      typeof e != "function" && c("Invalid_request");
      const i = d(t);
      (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).length !== 2 || typeof i.key != "string" || typeof i.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.label.length || Array.from(i.label).some((r) => {
        const s = r.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && c("Invalid_request"), (k(i.key) > 64 || k(i.label) > 128) && c("Resource_limit");
      const n = { key: i.key, label: i.label };
      return f(
        (r) => r.registerEditorCommand(
          n,
          (s) => U(s, async () => {
            const o = await e();
            return d(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: I });
Object.defineProperty(globalThis, "console", {
  value: w({
    log: (...t) => T("info", t),
    info: (...t) => T("info", t),
    warn: (...t) => T("warn", t),
    error: (...t) => T("error", t),
    debug: (...t) => T("debug", t)
  })
});
async function U(t, e) {
  R && c("Invalid_request"), R = t;
  try {
    const i = await e();
    for (; E.size; ) await Promise.all([...E]);
    return i;
  } finally {
    try {
      for (; L.length; ) {
        const i = L.shift();
        await f((n) => n.log(i.level, i.text));
      }
      et = 0;
    } finally {
      R = null;
    }
  }
}
async function ei(t) {
  if (C && c("Invalid_request"), J) return [];
  C = !0;
  try {
    return await U(t, async () => {
      D = Yt(await f((i) => i.getPluginInfo())), J = !0;
      const e = [];
      for (const i of tt.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const n = i.callback?.(D);
            return i.resolve(), n;
          }).then(
            () => i.resolve(),
            (n) => {
              throw i.reject(n), n;
            }
          )
        );
      for (await Promise.all(e); E.size; ) await Promise.all([...E]);
      return [];
    });
  } catch (e) {
    for (const i of tt.splice(0))
      i.reject(e);
    throw e;
  } finally {
    C = !1;
  }
}
function se(t) {
  var e = 0, i = t.children, n = i && i.length;
  if (!n) e = 1;
  else for (; --n >= 0; ) e += i[n].value;
  t.value = e;
}
function oe() {
  return this.eachAfter(se);
}
function ce(t) {
  var e = this, i, n = [e], r, s, o;
  do
    for (i = n.reverse(), n = []; e = i.pop(); )
      if (t(e), r = e.children, r) for (s = 0, o = r.length; s < o; ++s)
        n.push(r[s]);
  while (n.length);
  return this;
}
function ae(t) {
  for (var e = this, i = [e], n, r; e = i.pop(); )
    if (t(e), n = e.children, n) for (r = n.length - 1; r >= 0; --r)
      i.push(n[r]);
  return this;
}
function le(t) {
  for (var e = this, i = [e], n = [], r, s, o; e = i.pop(); )
    if (n.push(e), r = e.children, r) for (s = 0, o = r.length; s < o; ++s)
      i.push(r[s]);
  for (; e = n.pop(); )
    t(e);
  return this;
}
function he(t) {
  return this.eachAfter(function(e) {
    for (var i = +t(e.data) || 0, n = e.children, r = n && n.length; --r >= 0; ) i += n[r].value;
    e.value = i;
  });
}
function ue(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function _e(t) {
  for (var e = this, i = fe(e, t), n = [e]; e !== i; )
    e = e.parent, n.push(e);
  for (var r = n.length; t !== i; )
    n.splice(r, 0, t), t = t.parent;
  return n;
}
function fe(t, e) {
  if (t === e) return t;
  var i = t.ancestors(), n = e.ancestors(), r = null;
  for (t = i.pop(), e = n.pop(); t === e; )
    r = t, t = i.pop(), e = n.pop();
  return r;
}
function pe() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function de() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function ye() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function ge() {
  var t = this, e = [];
  return t.each(function(i) {
    i !== t && e.push({ source: i.parent, target: i });
  }), e;
}
function at(t, e) {
  var i = new H(t), n = +t.value && (i.value = t.value), r, s = [i], o, a, l, u;
  for (e == null && (e = xe); r = s.pop(); )
    if (n && (r.value = +r.data.value), (a = e(r.data)) && (u = a.length))
      for (r.children = new Array(u), l = u - 1; l >= 0; --l)
        s.push(o = r.children[l] = new H(a[l])), o.parent = r, o.depth = r.depth + 1;
  return i.eachBefore(ve);
}
function be() {
  return at(this).eachBefore(me);
}
function xe(t) {
  return t.children;
}
function me(t) {
  t.data = t.data.data;
}
function ve(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function H(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
H.prototype = at.prototype = {
  constructor: H,
  count: oe,
  each: ce,
  eachAfter: le,
  eachBefore: ae,
  sum: he,
  sort: ue,
  path: _e,
  ancestors: pe,
  descendants: de,
  leaves: ye,
  links: ge,
  copy: be
};
const ke = "2.1.2", Ie = {
  version: ke
}, { version: we } = Ie, Ae = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function Bt(t) {
  const e = Object.assign({}, Ae, t);
  function i(a) {
    const l = e[a];
    return typeof l == "function" ? l : () => l;
  }
  function n(a) {
    const l = o(s(), a, (u) => u.children);
    return l.update(), l.data;
  }
  function r() {
    const a = i("nodeSize"), l = i("spacing");
    return class Tt extends at.prototype.constructor {
      constructor(h) {
        super(h);
      }
      copy() {
        const h = o(this.constructor, this, (p) => p.children);
        return h.each((p) => p.data = p.data.data), h;
      }
      get size() {
        return a(this);
      }
      spacing(h) {
        return l(this, h);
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
        const h = this.ancestors();
        return h[h.length - 1];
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
          (h, p) => Tt.maxExtents(h, p.extents),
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
      static maxExtents(h, p) {
        return {
          top: Math.min(h.top, p.top),
          bottom: Math.max(h.bottom, p.bottom),
          left: Math.min(h.left, p.left),
          right: Math.max(h.right, p.right)
        };
      }
    };
  }
  function s() {
    const a = r(), l = i("nodeSize"), u = i("spacing");
    return class extends a {
      constructor(h) {
        super(h), Object.assign(this, {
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
        return l(this.data);
      }
      spacing(h) {
        return u(this.data, h.data);
      }
      get x() {
        return this.data.x;
      }
      set x(h) {
        this.data.x = h;
      }
      get y() {
        return this.data.y;
      }
      set y(h) {
        this.data.y = h;
      }
      update() {
        return zt(this), Mt(this), this;
      }
    };
  }
  function o(a, l, u) {
    const h = (p, _) => {
      const y = new a(p);
      Object.assign(y, {
        parent: _,
        depth: _ === null ? 0 : _.depth + 1,
        height: 0,
        length: 1
      });
      const b = u(p) || [];
      return y.children = b.length === 0 ? null : b.map((m) => h(m, y)), y.children && Object.assign(y, y.children.reduce(
        (m, q) => ({
          height: Math.max(m.height, q.height + 1),
          length: m.length + q.length
        }),
        y
      )), y;
    };
    return h(l, null);
  }
  return Object.assign(n, {
    nodeSize(a) {
      return arguments.length ? (e.nodeSize = a, n) : e.nodeSize;
    },
    spacing(a) {
      return arguments.length ? (e.spacing = a, n) : e.spacing;
    },
    children(a) {
      return arguments.length ? (e.children = a, n) : e.children;
    },
    hierarchy(a, l) {
      const u = typeof l > "u" ? e.children : l;
      return o(r(), a, u);
    },
    dump(a) {
      const l = i("nodeSize"), u = (h) => (p) => {
        const _ = h + "  ", y = h + "    ", { x: b, y: m } = p, q = l(p), S = p.children || [], O = S.length === 0 ? " " : `,${_}children: [${y}${S.map(u(y)).join(y)}${_}],${h}`;
        return `{ size: [${q.join(", ")}],${_}x: ${b}, y: ${m}${O}},`;
      };
      return u(`
`)(a);
    }
  }), n;
}
Bt.version = we;
const zt = (t, e = 0) => (t.y = e, (t.children || []).reduce((i, n) => {
  const [r, s] = i;
  zt(n, t.y + t.ySize);
  const o = (r === 0 ? n.lExt : n.rExt).bottom;
  r !== 0 && $e(t, r, s);
  const a = Be(o, r, s);
  return [r + 1, a];
}, [0, null]), qe(t), Te(t), t), Mt = (t, e, i) => {
  typeof e > "u" && (e = -t.relX - t.prelim, i = 0);
  const n = e + t.relX;
  return t.relX = n + t.prelim - i, t.prelim = 0, t.x = i + t.relX, (t.children || []).forEach((r) => Mt(r, n, t.x)), t;
}, qe = (t) => {
  (t.children || []).reduce((e, i) => {
    const [n, r] = e, s = n + i.shift, o = r + s + i.change;
    return i.relX += o, [s, o];
  }, [0, 0]);
}, $e = (t, e, i) => {
  const n = t.children[e - 1], r = t.children[e];
  let s = n, o = n.relX, a = r, l = r.relX, u = !0;
  for (; s && a; ) {
    s.bottom > i.lowY && (i = i.next);
    const h = o + s.prelim - (l + a.prelim) + s.xSize / 2 + a.xSize / 2 + s.spacing(a);
    (h > 0 || h < 0 && u) && (l += h, Pe(r, h), Se(t, e, i.index, h)), u = !1;
    const p = s.bottom, _ = a.bottom;
    p <= _ && (s = Ce(s), s && (o += s.relX)), p >= _ && (a = je(a), a && (l += a.relX));
  }
  !s && a ? Ee(t, e, a, l) : s && !a && Oe(t, e, s, o);
}, Pe = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, Se = (t, e, i, n) => {
  const r = t.children[e], s = e - i;
  if (s > 1) {
    const o = n / s;
    t.children[i + 1].shift += o, r.shift -= o, r.change -= n - o;
  }
}, je = (t) => t.hasChildren ? t.firstChild : t.lThr, Ce = (t) => t.hasChildren ? t.lastChild : t.rThr, Ee = (t, e, i, n) => {
  const r = t.firstChild, s = r.lExt, o = t.children[e];
  s.lThr = i;
  const a = n - i.relX - r.lExtRelX;
  s.relX += a, s.prelim -= a, r.lExt = o.lExt, r.lExtRelX = o.lExtRelX;
}, Oe = (t, e, i, n) => {
  const r = t.children[e], s = r.rExt, o = t.children[e - 1];
  s.rThr = i;
  const a = n - i.relX - r.rExtRelX;
  s.relX += a, s.prelim -= a, r.rExt = o.rExt, r.rExtRelX = o.rExtRelX;
}, Te = (t) => {
  if (t.hasChildren) {
    const e = t.firstChild, i = t.lastChild, n = (e.prelim + e.relX - e.xSize / 2 + i.relX + i.prelim + i.xSize / 2) / 2;
    Object.assign(t, {
      prelim: n,
      lExt: e.lExt,
      lExtRelX: e.lExtRelX,
      rExt: i.rExt,
      rExtRelX: i.rExtRelX
    });
  }
}, Be = (t, e, i) => {
  for (; i !== null && t >= i.lowY; )
    i = i.next;
  return {
    lowY: t,
    index: e,
    next: i
  };
}, M = Math.PI, nt = 2 * M, j = 1e-6, ze = nt - j;
function Nt(t) {
  this._ += t[0];
  for (let e = 1, i = t.length; e < i; ++e)
    this._ += arguments[e] + t[e];
}
function Me(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return Nt;
  const i = 10 ** e;
  return function(n) {
    this._ += n[0];
    for (let r = 1, s = n.length; r < s; ++r)
      this._ += Math.round(arguments[r] * i) / i + n[r];
  };
}
function Rt(t, e, i, n) {
  return t === i && e === n;
}
function Ne(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return Rt;
  const i = 10 ** e, n = function(r) {
    return Math.round(r * i);
  };
  return function(r, s, o, a) {
    return n(r) === n(o) && n(s) === n(a);
  };
}
class Re {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? Nt : Me(e), this._equal = e == null ? Rt : Ne(e);
  }
  moveTo(e, i) {
    this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +i}`;
  }
  closePath() {
    this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._append`Z`);
  }
  lineTo(e, i) {
    this._append`L${this._x1 = +e},${this._y1 = +i}`;
  }
  quadraticCurveTo(e, i, n, r) {
    this._append`Q${+e},${+i},${this._x1 = +n},${this._y1 = +r}`;
  }
  bezierCurveTo(e, i, n, r, s, o) {
    this._append`C${+e},${+i},${+n},${+r},${this._x1 = +s},${this._y1 = +o}`;
  }
  arcTo(e, i, n, r, s) {
    if (e = +e, i = +i, n = +n, r = +r, s = +s, s < 0) throw new Error(`negative radius: ${s}`);
    let o = this._x1, a = this._y1, l = n - e, u = r - i, h = o - e, p = a - i, _ = h * h + p * p;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = i}`;
    else if (_ > j) if (!(Math.abs(p * l - u * h) > j) || !s)
      this._append`L${this._x1 = e},${this._y1 = i}`;
    else {
      let y = n - o, b = r - a, m = l * l + u * u, q = y * y + b * b, S = Math.sqrt(m), O = Math.sqrt(_), z = s * Math.tan((M - Math.acos((m + _ - q) / (2 * S * O))) / 2), F = z / O, pt = z / S;
      Math.abs(F - 1) > j && this._append`L${e + F * h},${i + F * p}`, this._append`A${s},${s},0,0,${+(p * y > h * b)},${this._x1 = e + pt * l},${this._y1 = i + pt * u}`;
    }
  }
  arc(e, i, n, r, s, o) {
    if (e = +e, i = +i, n = +n, o = !!o, n < 0) throw new Error(`negative radius: ${n}`);
    let a = n * Math.cos(r), l = n * Math.sin(r), u = e + a, h = i + l, p = 1 ^ o, _ = o ? r - s : s - r;
    if (this._x1 === null ? this._append`M${u},${h}` : (Math.abs(this._x1 - u) > j || Math.abs(this._y1 - h) > j) && this._append`L${u},${h}`, !!n) {
      if (_ < 0 && (_ = _ % nt + nt), _ > ze)
        this._append`A${n},${n},0,1,${p},${e - a},${i - l}A${n},${n},0,1,${p},${this._x1 = u},${this._y1 = h}`;
      else if (_ > j) {
        const y = e + n * Math.cos(s), b = i + n * Math.sin(s);
        if (_ >= M && this._equal(u, h, y, b)) {
          _ /= 2;
          let m = r + _;
          this._append`A${n},${n},0,${+(_ >= M)},${p},${e + n * Math.cos(m)},${i + n * Math.sin(m)}`;
        }
        this._append`A${n},${n},0,${+(_ >= M)},${p},${this._x1 = y},${this._y1 = b}`;
      }
    }
  }
  rect(e, i, n, r) {
    this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +i}h${n = +n}v${+r}h${-n}Z`;
  }
  toString() {
    return this._;
  }
}
function At(t) {
  return function() {
    return t;
  };
}
const qt = 1e-12;
function Ue(t) {
  let e = 3;
  return t.digits = function(i) {
    if (!arguments.length) return e;
    if (i == null)
      e = null;
    else {
      const n = Math.floor(i);
      if (!(n >= 0)) throw new RangeError(`invalid digits: ${i}`);
      e = n;
    }
    return t;
  }, () => new Re(e);
}
var Xe = Array.prototype.slice;
function De(t) {
  return t[0];
}
function Le(t) {
  return t[1];
}
class He {
  constructor(e, i) {
    this._context = e, this._x = i;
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
  point(e, i) {
    switch (e = +e, i = +i, this._point) {
      case 0: {
        this._point = 1, this._line ? this._context.lineTo(e, i) : this._context.moveTo(e, i);
        break;
      }
      case 1:
        this._point = 2;
      // falls through
      default: {
        this._x ? this._context.bezierCurveTo(this._x0 = (this._x0 + e) / 2, this._y0, this._x0, i, e, i) : this._context.bezierCurveTo(this._x0, this._y0 = (this._y0 + i) / 2, e, this._y0, e, i);
        break;
      }
    }
    this._x0 = e, this._y0 = i;
  }
}
function Ze(t) {
  return new He(t, !0);
}
function We(t) {
  return t.source;
}
function Fe(t) {
  return t.target;
}
function Ge(t) {
  let e = We, i = Fe, n = De, r = Le, s = null, o = null, a = Ue(l);
  function l() {
    let u;
    const h = Xe.call(arguments), p = e.apply(this, h), _ = i.apply(this, h);
    if (s == null && (o = t(u = a())), o.lineStart(), h[0] = p, o.point(+n.apply(this, h), +r.apply(this, h)), h[0] = _, o.point(+n.apply(this, h), +r.apply(this, h)), o.lineEnd(), u) return o = null, u + "" || null;
  }
  return l.source = function(u) {
    return arguments.length ? (e = u, l) : e;
  }, l.target = function(u) {
    return arguments.length ? (i = u, l) : i;
  }, l.x = function(u) {
    return arguments.length ? (n = typeof u == "function" ? u : At(+u), l) : n;
  }, l.y = function(u) {
    return arguments.length ? (r = typeof u == "function" ? u : At(+u), l) : r;
  }, l.context = function(u) {
    return arguments.length ? (u == null ? s = o = null : o = t(s = u), l) : s;
  }, l;
}
function Ve() {
  return Ge(Ze);
}
function Z() {
}
function $t(t, e, i) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + i) / 6
  );
}
function lt(t) {
  this._context = t;
}
lt.prototype = {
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
        $t(this, this._x1, this._y1);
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
        $t(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function Ut(t, e) {
  this._basis = new lt(t), this._beta = e;
}
Ut.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var t = this._x, e = this._y, i = t.length - 1;
    if (i > 0)
      for (var n = t[0], r = e[0], s = t[i] - n, o = e[i] - r, a = -1, l; ++a <= i; )
        l = a / i, this._basis.point(
          this._beta * t[a] + (1 - this._beta) * (n + l * s),
          this._beta * e[a] + (1 - this._beta) * (r + l * o)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(t, e) {
    this._x.push(+t), this._y.push(+e);
  }
};
(function t(e) {
  function i(n) {
    return e === 1 ? new lt(n) : new Ut(n, e);
  }
  return i.beta = function(n) {
    return t(+n);
  }, i;
})(0.85);
function W(t, e, i) {
  t._context.bezierCurveTo(
    t._x1 + t._k * (t._x2 - t._x0),
    t._y1 + t._k * (t._y2 - t._y0),
    t._x2 + t._k * (t._x1 - e),
    t._y2 + t._k * (t._y1 - i),
    t._x2,
    t._y2
  );
}
function ht(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ht.prototype = {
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
        W(this, this._x1, this._y1);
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
        W(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return new ht(n, e);
  }
  return i.tension = function(n) {
    return t(+n);
  }, i;
})(0);
function ut(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ut.prototype = {
  areaStart: Z,
  areaEnd: Z,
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
        W(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return new ut(n, e);
  }
  return i.tension = function(n) {
    return t(+n);
  }, i;
})(0);
function _t(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
_t.prototype = {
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
        W(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return new _t(n, e);
  }
  return i.tension = function(n) {
    return t(+n);
  }, i;
})(0);
function ft(t, e, i) {
  var n = t._x1, r = t._y1, s = t._x2, o = t._y2;
  if (t._l01_a > qt) {
    var a = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, l = 3 * t._l01_a * (t._l01_a + t._l12_a);
    n = (n * a - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / l, r = (r * a - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / l;
  }
  if (t._l23_a > qt) {
    var u = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, h = 3 * t._l23_a * (t._l23_a + t._l12_a);
    s = (s * u + t._x1 * t._l23_2a - e * t._l12_2a) / h, o = (o * u + t._y1 * t._l23_2a - i * t._l12_2a) / h;
  }
  t._context.bezierCurveTo(n, r, s, o, t._x2, t._y2);
}
function Xt(t, e) {
  this._context = t, this._alpha = e;
}
Xt.prototype = {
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
      var i = this._x2 - t, n = this._y2 - e;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(i * i + n * n, this._alpha));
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
        ft(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return e ? new Xt(n, e) : new ht(n, 0);
  }
  return i.alpha = function(n) {
    return t(+n);
  }, i;
})(0.5);
function Dt(t, e) {
  this._context = t, this._alpha = e;
}
Dt.prototype = {
  areaStart: Z,
  areaEnd: Z,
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
      var i = this._x2 - t, n = this._y2 - e;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(i * i + n * n, this._alpha));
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
        ft(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return e ? new Dt(n, e) : new ut(n, 0);
  }
  return i.alpha = function(n) {
    return t(+n);
  }, i;
})(0.5);
function Lt(t, e) {
  this._context = t, this._alpha = e;
}
Lt.prototype = {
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
      var i = this._x2 - t, n = this._y2 - e;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(i * i + n * n, this._alpha));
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
        ft(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return e ? new Lt(n, e) : new _t(n, 0);
  }
  return i.alpha = function(n) {
    return t(+n);
  }, i;
})(0.5);
function Pt(t) {
  return t < 0 ? -1 : 1;
}
function St(t, e, i) {
  var n = t._x1 - t._x0, r = e - t._x1, s = (t._y1 - t._y0) / (n || r < 0 && -0), o = (i - t._y1) / (r || n < 0 && -0), a = (s * r + o * n) / (n + r);
  return (Pt(s) + Pt(o)) * Math.min(Math.abs(s), Math.abs(o), 0.5 * Math.abs(a)) || 0;
}
function jt(t, e) {
  var i = t._x1 - t._x0;
  return i ? (3 * (t._y1 - t._y0) / i - e) / 2 : e;
}
function Y(t, e, i) {
  var n = t._x0, r = t._y0, s = t._x1, o = t._y1, a = (s - n) / 3;
  t._context.bezierCurveTo(n + a, r + a * e, s - a, o - a * i, s, o);
}
function rt(t) {
  this._context = t;
}
rt.prototype = {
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
        Y(this, this._t0, jt(this, this._t0));
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(t, e) {
    var i = NaN;
    if (t = +t, e = +e, !(t === this._x1 && e === this._y1)) {
      switch (this._point) {
        case 0:
          this._point = 1, this._line ? this._context.lineTo(t, e) : this._context.moveTo(t, e);
          break;
        case 1:
          this._point = 2;
          break;
        case 2:
          this._point = 3, Y(this, jt(this, i = St(this, t, e)), i);
          break;
        default:
          Y(this, this._t0, i = St(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = i;
    }
  }
};
Object.create(rt.prototype).point = function(t, e) {
  rt.prototype.point.call(this, e, t);
};
const Ct = [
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
];
function Qe(t) {
  let e = t.split(`
`)[0];
  return e = e.replace(/^(TODO|DOING|DONE|NOW|LATER|WAITING|CANCELED|CANCELLED|IN-PROGRESS)\s+/i, ""), e = e.replace(/\[#[ABC]\]\s*/, ""), e = e.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2"), e = e.replace(/\[\[([^\]]*)\]\]/g, "$1"), e = e.replace(/\(\(([^)]*)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"), e = e.replace(/(\*\*|__)(.*?)\1/g, "$2"), e = e.replace(/(\*|_)(.*?)\1/g, "$2"), e = e.replace(/~~(.*?)~~/g, "$1"), e = e.replace(/==(.*?)==/g, "$1"), e = e.replace(/`([^`]*)`/g, "$1"), e = e.replace(/^\s*[-*+]\s+/, ""), e.trim();
}
function Ht(t) {
  const e = Qe(t.content ?? ""), i = t.collapsed === !0, n = [];
  if (!i && Array.isArray(t.children))
    for (const r of t.children) {
      const s = Ht(r);
      s && n.push(s);
    }
  return !e && n.length === 0 ? null : { title: e || " ", uuid: t.uuid ?? null, children: n };
}
function Ye(t) {
  return { width: Math.min(320, Math.max(40, t.length * 7.5 + 16)), height: 28 };
}
function Zt(t, e, i) {
  const { width: n, height: r } = Ye(t.title);
  return {
    title: t.title,
    uuid: t.uuid,
    width: n,
    height: r,
    depth: e,
    branch: i,
    children: t.children.map(
      (s, o) => Zt(s, e + 1, e === 0 ? o : i)
    )
  };
}
const K = 12, Et = 60;
function Ke(t) {
  const e = Bt({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (a) => [a.data.height + K, a.data.width + Et],
    spacing: (a, l) => a.parent === l.parent ? 0 : Et / 2
  }), i = e.hierarchy(t);
  e(i);
  const n = [];
  let r = 1 / 0, s = -1 / 0, o = -1 / 0;
  return i.each((a) => {
    const l = a.y, u = a.x;
    n.push({ node: a.data, cx: l, cy: u }), r = Math.min(r, u - (a.data.height + K) / 2), s = Math.max(s, u + (a.data.height + K) / 2), o = Math.max(o, l + a.data.width);
  }), { nodes: n, width: o, height: s - r };
}
const Je = Ve().x((t) => t[0]).y((t) => t[1]);
function ti(t, e, i, n) {
  const r = String(Je({ source: [t, e], target: [i, n] })), s = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    r
  );
  if (!s) return [];
  const o = s.slice(1).map(Number);
  return [
    { type: "move", x: o[0] - t, y: o[1] - e },
    { type: "cubic", x1: o[2] - t, y1: o[3] - e, x2: o[4] - t, y2: o[5] - e, x: o[6] - t, y: o[7] - e }
  ];
}
I.ready(async () => {
  const t = I.state(null), e = I.state(!1);
  async function i() {
    e.value = !0;
    try {
      const n = await I.Editor.getCurrentPageBlocksTree(), r = [];
      for (const s of n ?? []) {
        const o = Ht(s);
        o && r.push(o);
      }
      if (r.length === 0)
        t.value = null;
      else if (r.length === 1)
        t.value = r[0];
      else {
        const s = await I.Editor.getCurrentPage();
        t.value = {
          title: s?.name ?? "page",
          uuid: null,
          children: r
        };
      }
    } catch {
      t.value = null;
    }
    e.value = !1;
  }
  await I.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    () => {
      i();
    }
  ), I.App.onGraphChanged(() => {
    i();
  }), await I.UI.popup({ key: "main", title: "Markmap" }, () => {
    const n = t.value;
    if (!n)
      return P.column({ gap: 8, padding: 12 }, [
        P.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    const r = Zt(n, 0, 0), { nodes: s } = Ke(r), o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
    for (const _ of s) {
      o.set(_.node, _);
      for (const y of _.node.children)
        s.find((m) => m.node === y) && a.set(y, _);
    }
    let l = 1 / 0;
    for (const _ of s) l = Math.min(l, _.cy - _.node.height / 2);
    const u = -l + 8, h = 8, p = [];
    for (const _ of s) {
      const y = Ct[_.node.branch % Ct.length];
      _.cx + h, _.cy + u;
      const b = a.get(_.node);
      if (b) {
        const m = b.cx + h + b.node.width, q = b.cy + u, S = _.cx + h, O = _.cy + u, z = ti(m, q, S, O);
        z.length > 0 && p.push(
          P.path({
            key: `edge-${_.cx}-${_.cy}`,
            x: m,
            y: q,
            commands: z,
            stroke: y,
            strokeWidth: 1.5
          })
        );
      }
      p.push(
        P.positioned({
          key: `node-${_.node.uuid ?? `${_.cx}-${_.cy}`}`,
          x: _.cx + h,
          y: _.cy + u - _.node.height / 2,
          child: P.button({
            label: _.node.title,
            variant: "ghost",
            onPress: () => {
              _.node.uuid && I.App.navigate({ kind: "block", uuid: _.node.uuid });
            }
          })
        })
      );
    }
    return P.scroll(
      P.canvas({ children: p })
    );
  }), await i();
});
export {
  ei as run
};
