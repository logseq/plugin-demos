const bt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class P extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const Yt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function c(t) {
  throw new P(t);
}
function w(t) {
  let e = 0;
  for (const i of t) {
    const n = i.codePointAt(0);
    n >= 55296 && n <= 57343 && c("Invalid_request"), e += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return e;
}
function y(t) {
  let e = 0, i = 0;
  const n = /* @__PURE__ */ new Set();
  function r(o) {
    const a = w(o);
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
      if (Reflect.ownKeys(h).some((d) => typeof d != "string") && c("Invalid_request"), l)
        return o.length > 4096 && c("Resource_limit"), Object.keys(h).length !== o.length + 1 && c("Invalid_request"), Array.from({ length: o.length }, (d, g) => {
          const m = h[String(g)];
          return (!m || !("value" in m)) && c("Invalid_request"), s(m.value, a + 1);
        });
      const p = /* @__PURE__ */ Object.create(null);
      for (const d of Object.keys(h)) {
        const g = h[d];
        "value" in g || c("Invalid_request"), p[r(d)] = s(g.value, a + 1);
      }
      return p;
    } finally {
      n.delete(o);
    }
  }
  return s(t, 0);
}
function b(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && c("Invalid_request"), t;
  if (typeof t == "string")
    return y(t), t.length || c("Invalid_request"), t;
  const e = y(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && c("Invalid_request"), { uuid: e.uuid };
}
function mt(t) {
  if (t === void 0) return !1;
  const e = y(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((i) => i !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && c("Invalid_request"), e.includeChildren === !0;
}
function Kt(t) {
  typeof t != "string" && c("Invalid_request"), y(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || c("Invalid_request"), e;
}
function S(t) {
  return new Proxy(Object.freeze(t), {
    get(e, i, n) {
      if (i !== "then")
        return typeof i == "string" && !Object.prototype.hasOwnProperty.call(e, i) && c("Unsupported"), Reflect.get(e, i, n);
    }
  });
}
function F(t) {
  const e = y(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [i, n] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(i) && c("Unsupported"), i === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && c("Invalid_request") : (!["before", "sibling", "start", "end"].includes(i) || typeof n != "boolean") && c("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && c("Invalid_request"), e;
}
function X(t, e = !1) {
  const i = y(t);
  (!i || typeof i != "object" || Array.isArray(i)) && c("Invalid_request");
  const n = Object.entries(i);
  n.length > 32 && c("Resource_limit");
  for (const [r, s] of n)
    L(r), s === null ? e || c("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && c("Unsupported");
  return Object.fromEntries(n);
}
function Jt(t) {
  const e = y(t);
  (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
  for (const [i, n] of Object.entries(e))
    (i === "uuid" || i === "customUUID") && c("Unsupported"), (!["before", "sibling", "keepUUID"].includes(i) || typeof n != "boolean") && c("Invalid_request"), i === "keepUUID" && n && c("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function te(t) {
  const e = y(t);
  let i = 0, n = 0;
  const r = (s) => {
    ++i > 32 && c("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
    for (const a of Object.keys(s))
      (a === "uuid" || a === "customUUID") && c("Unsupported"), ["content", "properties", "children"].includes(a) || c("Invalid_request");
    typeof s.content != "string" && c("Invalid_request");
    const o = X(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(o).length, n > 32 && c("Resource_limit"), "children" in s && !Array.isArray(s.children) && c("Invalid_request"), {
      content: C(s.content),
      properties: o,
      children: Array.isArray(s.children) ? s.children.map(r) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(r);
}
function xt(t) {
  const e = y(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((i) => i !== "properties")) && c("Invalid_request"), X("properties" in e ? e.properties : {});
}
function L(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && c("Invalid_request"), w(t) > 64 && c("Resource_limit"), t;
}
function C(t) {
  return typeof t != "string" && c("Invalid_request"), y(t);
}
function ee(t, e, i = !1) {
  if (t === void 0) return;
  const n = y(t);
  (!n || typeof n != "object" || Array.isArray(n)) && c("Invalid_request");
  for (const [r, s] of Object.entries(n))
    e.includes(r) || c("Invalid_request"), i && typeof s != "boolean" && c("Invalid_request"), (!i || s !== !1) && c("Unsupported");
}
function ie(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || c("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > bt.length || e.some((i) => !bt.includes(i)) || new Set(e).size !== e.length) && c("Invalid_request"), S({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let D = null, H = null, et = !1, T = !1;
const O = /* @__PURE__ */ new Set(), it = [], W = [];
let nt = 0;
function at(t) {
  return O.add(t), Promise.prototype.then.call(
    t,
    () => O.delete(t),
    () => O.delete(t)
  ), t;
}
class ne extends Promise {
  then(e, i) {
    return at(super.then(e, i));
  }
}
function _(t) {
  if (!D) return Promise.reject(new P("Invalid_request"));
  const e = t(D).catch((i) => {
    throw typeof i == "string" && Yt.has(i) ? new P(i) : i;
  });
  return at(e);
}
function re(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new P("Unsupported")) : et ? t === void 0 ? Promise.resolve() : Promise.reject(new P("Unsupported")) : new ne(
    (e, i) => it.push({ callback: t, resolve: e, reject: i })
  );
}
function R(t, e) {
  const i = e.map((n) => {
    if (n instanceof Error) {
      const r = Object.getOwnPropertyDescriptor(n, "message");
      return r ? ((!("value" in r) || typeof r.value != "string") && c("Invalid_request"), r.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(y(n));
  }).join(" ");
  nt += w(i), (nt > 8192 || W.length >= 32) && c("Resource_limit"), W.push({ level: t, text: i });
}
function vt(t, ...e) {
  (typeof t != "string" || !t.length) && c("Invalid_request");
  const i = y({ query: t, inputs: e });
  return _(
    (n) => n.datascriptQuery(i.query, i.inputs)
  );
}
const Bt = /* @__PURE__ */ new Map(), kt = /* @__PURE__ */ new Map();
function se(t) {
  return _(
    (e) => e.allocateCallback(
      (i, n) => G(i, async () => (await t(n ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && c("Invalid_request"), e.slot));
}
function oe(t, e, i) {
  i.set(t, e);
  let n = kt.get(t);
  return n || (n = se((r) => {
    const s = Bt.get(t);
    if (s) return s(r);
  }), kt.set(t, n)), n;
}
function lt(t) {
  for (const [e, i] of t) Bt.set(e, i);
}
async function z(t, e, i, n) {
  if (e > 64 && c("Resource_limit"), t !== null && typeof t == "object" && ht.has(t))
    return z(t.value, e, i, n);
  if (typeof t == "function")
    return { slot: await oe(i.join("/"), t, n) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return w(t) > 65536 && c("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || c("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && c("Resource_limit");
    const r = [];
    for (let s = 0; s < t.length; s++)
      r.push(await z(t[s], e + 1, [...i, String(s)], n));
    return r;
  }
  if (typeof t == "object") {
    const r = Object.getPrototypeOf(t);
    r !== Object.prototype && r !== null && c("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t))
      w(o) > 128 && c("Resource_limit"), s[o] = await z(
        t[o],
        e + 1,
        [...i, o],
        n
      );
    return s;
  }
  c("Invalid_request");
}
const rt = /* @__PURE__ */ new Map();
let Y = !1;
function ce() {
  if (Y || rt.size === 0) return;
  Y = !0;
  const t = Promise.resolve().then(async () => {
    Y = !1;
    for (const [e, i] of rt)
      try {
        const n = /* @__PURE__ */ new Map(), r = await z(await i(), 0, [e], n);
        await _((s) => s.setUiTree(e, r)), lt(n);
      } catch (n) {
        if (n instanceof P && n.code === "Invalid_request")
          return;
        R("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  at(t);
}
const ht = /* @__PURE__ */ new WeakSet();
function ae(t) {
  let e = t;
  const i = {
    get value() {
      return e;
    },
    set value(n) {
      Object.is(n, e) || (e = n, ce());
    }
  };
  return ht.add(i), i;
}
function le(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request"), w(t) > 64 && c("Resource_limit"), t;
}
function I(t, e, i) {
  for (const n of Object.keys(t))
    e.includes(n) || c("Invalid_request");
  typeof i != "string" && c("Invalid_request");
}
function x(t, e) {
  return Object.freeze({ type: t, ...e });
}
const $ = S({
  text(t) {
    return typeof t == "string" ? x("text", { content: t }) : (I(t, ["content", "size", "weight", "color", "mono", "align"], "text"), x("text", t));
  },
  button(t) {
    return I(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && c("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && c("Invalid_request"), x("button", t);
  },
  input(t) {
    return I(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && c("Invalid_request"), x("text-input", t);
  },
  checkbox(t) {
    return I(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && c("Invalid_request"), x("checkbox", t);
  },
  link(t) {
    return I(t, ["label", "url"], "link"), x("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? x("column", { children: t }) : (I(t, ["gap", "padding", "cross", "children"], "column"), x("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? x("row", { children: t }) : (I(t, ["gap", "padding", "cross", "children"], "row"), x("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return x("grid", { columns: 1, children: t });
    I(t, ["columns", "gap", "padding", "children"], "grid");
    const i = t.columns;
    return typeof i != "number" && !(i !== null && typeof i == "object" && ht.has(i)) && c("Invalid_request"), x("grid", { ...t, children: e ?? t.children });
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
    return Array.isArray(t) ? x("canvas", { children: t }) : (I(t, ["children", "onViewport"], "canvas"), t.onViewport !== void 0 && typeof t.onViewport != "function" && c("Invalid_request"), x("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return I(t, ["key", "x", "y", "child"], "positioned"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return I(
      t,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...t });
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return I(t, ["uuid", "editable"], "block"), x("block", t);
  }
});
function It(t, e, i) {
  if (!T) return Promise.reject(new P("Unsupported"));
  typeof i != "function" && c("Invalid_request");
  const n = y(e);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && c("Invalid_request"), t === "shortcut" && typeof n.binding != "string" && c("Invalid_request");
  const r = {
    kind: t,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (r.icon = n.icon), typeof n.binding == "string" && (r.binding = n.binding), _(
    (s) => s.registerChrome(
      y(r),
      (o) => G(o, async () => (await i(), []))
    )
  );
}
function wt(t) {
  const e = y(t);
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
const Et = {
  settings: [],
  theme: [],
  graph: []
}, At = { settings: !1, theme: !1, graph: !1 };
function K(t, e) {
  return typeof e != "function" && c("Invalid_request"), Et[t].push(e), At[t] ? Promise.resolve() : _(
    (i) => i.subscribeEvent(
      t,
      (n, r) => G(n, async () => {
        const s = y(r);
        for (const o of Et[t]) await o(s);
        return [];
      })
    )
  ).then(() => {
    At[t] = !0;
  });
}
async function $t(t, e, i) {
  typeof i != "function" && c("Invalid_request");
  const n = y(e);
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length) && c("Invalid_request"), (w(n.key) > 64 || w(n.title) > 128) && c("Resource_limit");
  const r = n.key, s = { key: r, title: n.title, kind: t };
  await _((l) => l.registerSurface(s)), rt.set(r, i);
  const o = /* @__PURE__ */ new Map(), a = await z(await i(), 0, [r], o);
  await _((l) => l.setUiTree(r, a)), lt(o);
}
const k = S({
  ready: re,
  get baseInfo() {
    return H || c("Invalid_request"), H;
  },
  Editor: S({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && c("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await _((i) => i.setBulletThreading(e));
    },
    insertBatchBlock(t, e, i = {}) {
      const n = b(t), r = te(e), s = Jt(i);
      return _((o) => o.insertBatchBlock(n, r, s));
    },
    prependBlockInPage(t, e, i = {}) {
      const n = b(t), r = C(e), s = xt(i);
      return _(
        (o) => o.insertPageBlock(n, r, "prepend", s)
      );
    },
    appendBlockInPage(t, e, i = {}) {
      const n = b(t), r = C(e), s = xt(i);
      return _(
        (o) => o.insertPageBlock(n, r, "append", s)
      );
    },
    patchBlockProperties(t, e) {
      const i = b(t), n = X(e, !0);
      return _((r) => r.patchBlockProperties(i, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const i = b(t), n = X(e);
      return _((r) => r.patchBlockProperties(i, n)).then(
        () => {
        }
      );
    },
    createBlock(t, e, i = {}) {
      const n = b(t), r = C(e), s = y(i);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      const { properties: o = {}, ...a } = s, l = X(o), u = F(a);
      return _(
        (h) => h.createBlockWithProperties(n, r, u, l)
      );
    },
    getCurrentPageBlocksTree() {
      return _((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return _((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const i = b(t), n = Kt(e);
      return _((r) => r.getBlockProperty(i, n));
    },
    getPageProperties(t) {
      const e = b(t);
      return _((i) => i.getPageProperties(e));
    },
    getTodayPage() {
      return _((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && c("Unsupported"), _((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = b(t);
      return _((i) => i.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = b(t);
      return _((i) => i.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = b(t);
      return _((i) => i.removeBlock(e));
    },
    moveBlock(t, e, i = {}) {
      const n = b(t), r = b(e), s = y(i);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([o, a]) => !["before", "children"].includes(o) || typeof a != "boolean"
      ) || s.before && s.children) && c("Invalid_request"), _((o) => o.moveBlock(n, r, s));
    },
    createPage(t, e, i = {}) {
      const n = C(t), r = y(i);
      if (n.trim() || c("Invalid_request"), e !== void 0) {
        const s = y(e);
        (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request"), Object.keys(s).length && c("Unsupported");
      }
      (!r || typeof r != "object" || Array.isArray(r)) && c("Invalid_request");
      for (const [s, o] of Object.entries(r))
        s === "customUUID" ? (typeof o != "string" && c("Invalid_request"), F({ customUUID: o })) : s === "redirect" ? o !== !1 && c("Unsupported") : ["journal", "class", "schema"].includes(s) ? c("Unsupported") : c("Invalid_request");
      return _((s) => s.createPage(n, r));
    },
    renamePage(t, e) {
      const i = b(t), n = C(e);
      return n.trim() || c("Invalid_request"), _((r) => r.renamePage(i, n));
    },
    deletePage(t) {
      const e = b(t);
      return _((i) => i.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = b(t);
      return _((i) => i.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = b(t);
      return _((i) => i.getSiblingBlock("next", e));
    },
    async checkEditing() {
      return (await _((t) => t.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await _((t) => t.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => _((t) => t.getCurrentBlock()),
    getCurrentPage: () => _((t) => t.getCurrentPage()),
    getBlock(t, e) {
      const i = mt(e), n = b(t);
      return _(
        (r) => i ? r.getBlockTree(n) : r.getBlock(n)
      );
    },
    getPage(t, e) {
      mt(e) && c("Unsupported");
      const i = b(t);
      return _((n) => n.getPage(i));
    },
    getBlockProperties(t) {
      const e = b(t);
      return _((i) => i.getBlockProperties(e));
    },
    insertBlock(t, e, i) {
      const n = b(t), r = C(e), s = F(i);
      return _((o) => o.insertBlock(n, r, s));
    },
    updateBlock(t, e, i = {}) {
      const n = b(t), r = C(e), s = y(i);
      (!s || typeof s != "object" || Array.isArray(s)) && c("Invalid_request");
      for (const a of Object.keys(s))
        a === "schema" && c("Unsupported"), a !== "properties" && c("Invalid_request");
      const o = "properties" in s ? s.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && c("Invalid_request"), Object.keys(o).length > 32 && c("Resource_limit");
      for (const [a, l] of Object.entries(o))
        L(a), l !== null && !["string", "number", "boolean"].includes(typeof l) && c("Unsupported");
      return _(
        (a) => a.updateBlock(
          n,
          r,
          o
        )
      );
    },
    upsertBlockProperty(t, e, i, n) {
      const r = b(t), s = L(e), o = y(i);
      return o === null && c("Invalid_request"), typeof o != "string" && typeof o != "number" && typeof o != "boolean" && c("Unsupported"), ee(n, ["reset", "entityId"], !0), _((a) => a.upsertBlockProperty(r, s, o));
    },
    removeBlockProperty(t, e) {
      const i = b(t), n = L(e);
      return _((r) => r.removeBlockProperty(i, n));
    },
    getPageLinkedReferences(t) {
      const e = b(t);
      return _((i) => i.getPageLinkedReferences(e));
    }
  }),
  DB: S({
    q: vt,
    datascriptQuery: vt
  }),
  state: ae,
  ui: $,
  useSettingsSchema(t) {
    if (!T) return Promise.reject(new P("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && c("Invalid_request");
    const e = t.map((i) => {
      const n = y(i);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && c("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && c("Invalid_request"), n;
    });
    return _((i) => i.useSettingsSchema(e));
  },
  Settings: S({
    async all() {
      const t = await _((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    },
    async get(t) {
      const e = await _((n) => n.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && c("Invalid_request");
      const i = e;
      return Object.prototype.hasOwnProperty.call(i, t) ? i[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && c("Invalid_request");
      const i = y(e);
      return typeof i != "boolean" && typeof i != "number" && typeof i != "string" && c("Unsupported"), _((n) => n.updateSetting(t, i));
    }
  }),
  UI: S({
    registerPanel(t) {
      if (!T) return Promise.reject(new P("Unsupported"));
      const e = y(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && c("Invalid_request"), (w(e.key) > 64 || w(e.title) > 128) && c("Resource_limit");
      const i = { key: e.key, title: e.title };
      return _((n) => n.registerSurface(i));
    },
    async setTree(t, e) {
      const i = le(t), n = /* @__PURE__ */ new Map(), r = await z(e, 0, [i], n);
      await _((s) => s.setUiTree(i, r)), lt(n);
    },
    async panel(t, e) {
      return $t("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return $t("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && c("Invalid_request"), await _((i) => i.setSurfaceVisible(t, e));
    }
  }),
  App: S({
    navigate(t) {
      return _((e) => e.navigate(wt(t)));
    },
    openInSidebar(t) {
      return _((e) => e.openInSidebar(wt(t)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return It("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return It("shortcut", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return K("settings", t);
    },
    onThemeModeChanged(t) {
      return K("theme", t);
    },
    onGraphChanged(t) {
      return K("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const t = y(await _((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && c("Invalid_request"), t;
    }
  }),
  Commands: S({
    registerEditorCommand(t, e) {
      if (!T) return Promise.reject(new P("Unsupported"));
      typeof e != "function" && c("Invalid_request");
      const i = y(t);
      (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).length !== 2 || typeof i.key != "string" || typeof i.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.label.length || Array.from(i.label).some((r) => {
        const s = r.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && c("Invalid_request"), (w(i.key) > 64 || w(i.label) > 128) && c("Resource_limit");
      const n = { key: i.key, label: i.label };
      return _(
        (r) => r.registerEditorCommand(
          n,
          (s) => G(s, async () => {
            const o = await e();
            return y(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: k });
Object.defineProperty(globalThis, "console", {
  value: S({
    log: (...t) => R("info", t),
    info: (...t) => R("info", t),
    warn: (...t) => R("warn", t),
    error: (...t) => R("error", t),
    debug: (...t) => R("debug", t)
  })
});
async function G(t, e) {
  D && c("Invalid_request"), D = t;
  try {
    const i = await e();
    for (; O.size; ) await Promise.all([...O]);
    return i;
  } finally {
    try {
      for (; W.length; ) {
        const i = W.shift();
        await _((n) => n.log(i.level, i.text));
      }
      nt = 0;
    } finally {
      D = null;
    }
  }
}
async function oi(t) {
  if (T && c("Invalid_request"), et) return [];
  T = !0;
  try {
    return await G(t, async () => {
      H = ie(await _((i) => i.getPluginInfo())), et = !0;
      const e = [];
      for (const i of it.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const n = i.callback?.(H);
            return i.resolve(), n;
          }).then(
            () => i.resolve(),
            (n) => {
              throw i.reject(n), n;
            }
          )
        );
      for (await Promise.all(e); O.size; ) await Promise.all([...O]);
      return [];
    });
  } catch (e) {
    for (const i of it.splice(0))
      i.reject(e);
    throw e;
  } finally {
    T = !1;
  }
}
function he(t) {
  var e = 0, i = t.children, n = i && i.length;
  if (!n) e = 1;
  else for (; --n >= 0; ) e += i[n].value;
  t.value = e;
}
function ue() {
  return this.eachAfter(he);
}
function _e(t) {
  var e = this, i, n = [e], r, s, o;
  do
    for (i = n.reverse(), n = []; e = i.pop(); )
      if (t(e), r = e.children, r) for (s = 0, o = r.length; s < o; ++s)
        n.push(r[s]);
  while (n.length);
  return this;
}
function fe(t) {
  for (var e = this, i = [e], n, r; e = i.pop(); )
    if (t(e), n = e.children, n) for (r = n.length - 1; r >= 0; --r)
      i.push(n[r]);
  return this;
}
function pe(t) {
  for (var e = this, i = [e], n = [], r, s, o; e = i.pop(); )
    if (n.push(e), r = e.children, r) for (s = 0, o = r.length; s < o; ++s)
      i.push(r[s]);
  for (; e = n.pop(); )
    t(e);
  return this;
}
function de(t) {
  return this.eachAfter(function(e) {
    for (var i = +t(e.data) || 0, n = e.children, r = n && n.length; --r >= 0; ) i += n[r].value;
    e.value = i;
  });
}
function ye(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function ge(t) {
  for (var e = this, i = be(e, t), n = [e]; e !== i; )
    e = e.parent, n.push(e);
  for (var r = n.length; t !== i; )
    n.splice(r, 0, t), t = t.parent;
  return n;
}
function be(t, e) {
  if (t === e) return t;
  var i = t.ancestors(), n = e.ancestors(), r = null;
  for (t = i.pop(), e = n.pop(); t === e; )
    r = t, t = i.pop(), e = n.pop();
  return r;
}
function me() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function xe() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function ve() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function ke() {
  var t = this, e = [];
  return t.each(function(i) {
    i !== t && e.push({ source: i.parent, target: i });
  }), e;
}
function ut(t, e) {
  var i = new Z(t), n = +t.value && (i.value = t.value), r, s = [i], o, a, l, u;
  for (e == null && (e = we); r = s.pop(); )
    if (n && (r.value = +r.data.value), (a = e(r.data)) && (u = a.length))
      for (r.children = new Array(u), l = u - 1; l >= 0; --l)
        s.push(o = r.children[l] = new Z(a[l])), o.parent = r, o.depth = r.depth + 1;
  return i.eachBefore(Ae);
}
function Ie() {
  return ut(this).eachBefore(Ee);
}
function we(t) {
  return t.children;
}
function Ee(t) {
  t.data = t.data.data;
}
function Ae(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function Z(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
Z.prototype = ut.prototype = {
  constructor: Z,
  count: ue,
  each: _e,
  eachAfter: pe,
  eachBefore: fe,
  sum: de,
  sort: ye,
  path: ge,
  ancestors: me,
  descendants: xe,
  leaves: ve,
  links: ke,
  copy: Ie
};
const $e = "2.1.2", Se = {
  version: $e
}, { version: Pe } = Se, qe = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function zt(t) {
  const e = Object.assign({}, qe, t);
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
    return class Rt extends ut.prototype.constructor {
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
          (h, p) => Rt.maxExtents(h, p.extents),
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
        return Mt(this), Ut(this), this;
      }
    };
  }
  function o(a, l, u) {
    const h = (p, d) => {
      const g = new a(p);
      Object.assign(g, {
        parent: d,
        depth: d === null ? 0 : d.depth + 1,
        height: 0,
        length: 1
      });
      const m = u(p) || [];
      return g.children = m.length === 0 ? null : m.map((v) => h(v, g)), g.children && Object.assign(g, g.children.reduce(
        (v, E) => ({
          height: Math.max(v.height, E.height + 1),
          length: v.length + E.length
        }),
        g
      )), g;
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
        const d = h + "  ", g = h + "    ", { x: m, y: v } = p, E = l(p), f = p.children || [], A = f.length === 0 ? " " : `,${d}children: [${g}${f.map(u(g)).join(g)}${d}],${h}`;
        return `{ size: [${E.join(", ")}],${d}x: ${m}, y: ${v}${A}},`;
      };
      return u(`
`)(a);
    }
  }), n;
}
zt.version = Pe;
const Mt = (t, e = 0) => (t.y = e, (t.children || []).reduce((i, n) => {
  const [r, s] = i;
  Mt(n, t.y + t.ySize);
  const o = (r === 0 ? n.lExt : n.rExt).bottom;
  r !== 0 && Ce(t, r, s);
  const a = Ue(o, r, s);
  return [r + 1, a];
}, [0, null]), je(t), Me(t), t), Ut = (t, e, i) => {
  typeof e > "u" && (e = -t.relX - t.prelim, i = 0);
  const n = e + t.relX;
  return t.relX = n + t.prelim - i, t.prelim = 0, t.x = i + t.relX, (t.children || []).forEach((r) => Ut(r, n, t.x)), t;
}, je = (t) => {
  (t.children || []).reduce((e, i) => {
    const [n, r] = e, s = n + i.shift, o = r + s + i.change;
    return i.relX += o, [s, o];
  }, [0, 0]);
}, Ce = (t, e, i) => {
  const n = t.children[e - 1], r = t.children[e];
  let s = n, o = n.relX, a = r, l = r.relX, u = !0;
  for (; s && a; ) {
    s.bottom > i.lowY && (i = i.next);
    const h = o + s.prelim - (l + a.prelim) + s.xSize / 2 + a.xSize / 2 + s.spacing(a);
    (h > 0 || h < 0 && u) && (l += h, Ne(r, h), Te(t, e, i.index, h)), u = !1;
    const p = s.bottom, d = a.bottom;
    p <= d && (s = Be(s), s && (o += s.relX)), p >= d && (a = Oe(a), a && (l += a.relX));
  }
  !s && a ? Re(t, e, a, l) : s && !a && ze(t, e, s, o);
}, Ne = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, Te = (t, e, i, n) => {
  const r = t.children[e], s = e - i;
  if (s > 1) {
    const o = n / s;
    t.children[i + 1].shift += o, r.shift -= o, r.change -= n - o;
  }
}, Oe = (t) => t.hasChildren ? t.firstChild : t.lThr, Be = (t) => t.hasChildren ? t.lastChild : t.rThr, Re = (t, e, i, n) => {
  const r = t.firstChild, s = r.lExt, o = t.children[e];
  s.lThr = i;
  const a = n - i.relX - r.lExtRelX;
  s.relX += a, s.prelim -= a, r.lExt = o.lExt, r.lExtRelX = o.lExtRelX;
}, ze = (t, e, i, n) => {
  const r = t.children[e], s = r.rExt, o = t.children[e - 1];
  s.rThr = i;
  const a = n - i.relX - r.rExtRelX;
  s.relX += a, s.prelim -= a, r.rExt = o.rExt, r.rExtRelX = o.rExtRelX;
}, Me = (t) => {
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
}, Ue = (t, e, i) => {
  for (; i !== null && t >= i.lowY; )
    i = i.next;
  return {
    lowY: t,
    index: e,
    next: i
  };
}, U = Math.PI, st = 2 * U, N = 1e-6, Xe = st - N;
function Xt(t) {
  this._ += t[0];
  for (let e = 1, i = t.length; e < i; ++e)
    this._ += arguments[e] + t[e];
}
function De(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return Xt;
  const i = 10 ** e;
  return function(n) {
    this._ += n[0];
    for (let r = 1, s = n.length; r < s; ++r)
      this._ += Math.round(arguments[r] * i) / i + n[r];
  };
}
function Dt(t, e, i, n) {
  return t === i && e === n;
}
function Ge(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return Dt;
  const i = 10 ** e, n = function(r) {
    return Math.round(r * i);
  };
  return function(r, s, o, a) {
    return n(r) === n(o) && n(s) === n(a);
  };
}
class Le {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? Xt : De(e), this._equal = e == null ? Dt : Ge(e);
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
    let o = this._x1, a = this._y1, l = n - e, u = r - i, h = o - e, p = a - i, d = h * h + p * p;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = i}`;
    else if (d > N) if (!(Math.abs(p * l - u * h) > N) || !s)
      this._append`L${this._x1 = e},${this._y1 = i}`;
    else {
      let g = n - o, m = r - a, v = l * l + u * u, E = g * g + m * m, f = Math.sqrt(v), A = Math.sqrt(d), j = s * Math.tan((U - Math.acos((v + d - E) / (2 * f * A))) / 2), B = j / A, q = j / f;
      Math.abs(B - 1) > N && this._append`L${e + B * h},${i + B * p}`, this._append`A${s},${s},0,0,${+(p * g > h * m)},${this._x1 = e + q * l},${this._y1 = i + q * u}`;
    }
  }
  arc(e, i, n, r, s, o) {
    if (e = +e, i = +i, n = +n, o = !!o, n < 0) throw new Error(`negative radius: ${n}`);
    let a = n * Math.cos(r), l = n * Math.sin(r), u = e + a, h = i + l, p = 1 ^ o, d = o ? r - s : s - r;
    if (this._x1 === null ? this._append`M${u},${h}` : (Math.abs(this._x1 - u) > N || Math.abs(this._y1 - h) > N) && this._append`L${u},${h}`, !!n) {
      if (d < 0 && (d = d % st + st), d > Xe)
        this._append`A${n},${n},0,1,${p},${e - a},${i - l}A${n},${n},0,1,${p},${this._x1 = u},${this._y1 = h}`;
      else if (d > N) {
        const g = e + n * Math.cos(s), m = i + n * Math.sin(s);
        if (d >= U && this._equal(u, h, g, m)) {
          d /= 2;
          let v = r + d;
          this._append`A${n},${n},0,${+(d >= U)},${p},${e + n * Math.cos(v)},${i + n * Math.sin(v)}`;
        }
        this._append`A${n},${n},0,${+(d >= U)},${p},${this._x1 = g},${this._y1 = m}`;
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
function St(t) {
  return function() {
    return t;
  };
}
const Pt = 1e-12;
function He(t) {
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
  }, () => new Le(e);
}
var We = Array.prototype.slice;
function Ze(t) {
  return t[0];
}
function Qe(t) {
  return t[1];
}
class Ve {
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
function Fe(t) {
  return new Ve(t, !0);
}
function Ye(t) {
  return t.source;
}
function Ke(t) {
  return t.target;
}
function Je(t) {
  let e = Ye, i = Ke, n = Ze, r = Qe, s = null, o = null, a = He(l);
  function l() {
    let u;
    const h = We.call(arguments), p = e.apply(this, h), d = i.apply(this, h);
    if (s == null && (o = t(u = a())), o.lineStart(), h[0] = p, o.point(+n.apply(this, h), +r.apply(this, h)), h[0] = d, o.point(+n.apply(this, h), +r.apply(this, h)), o.lineEnd(), u) return o = null, u + "" || null;
  }
  return l.source = function(u) {
    return arguments.length ? (e = u, l) : e;
  }, l.target = function(u) {
    return arguments.length ? (i = u, l) : i;
  }, l.x = function(u) {
    return arguments.length ? (n = typeof u == "function" ? u : St(+u), l) : n;
  }, l.y = function(u) {
    return arguments.length ? (r = typeof u == "function" ? u : St(+u), l) : r;
  }, l.context = function(u) {
    return arguments.length ? (u == null ? s = o = null : o = t(s = u), l) : s;
  }, l;
}
function ti() {
  return Je(Fe);
}
function Q() {
}
function qt(t, e, i) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + i) / 6
  );
}
function _t(t) {
  this._context = t;
}
_t.prototype = {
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
        qt(this, this._x1, this._y1);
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
        qt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function Gt(t, e) {
  this._basis = new _t(t), this._beta = e;
}
Gt.prototype = {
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
    return e === 1 ? new _t(n) : new Gt(n, e);
  }
  return i.beta = function(n) {
    return t(+n);
  }, i;
})(0.85);
function V(t, e, i) {
  t._context.bezierCurveTo(
    t._x1 + t._k * (t._x2 - t._x0),
    t._y1 + t._k * (t._y2 - t._y0),
    t._x2 + t._k * (t._x1 - e),
    t._y2 + t._k * (t._y1 - i),
    t._x2,
    t._y2
  );
}
function ft(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ft.prototype = {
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
        V(this, this._x1, this._y1);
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
        V(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return new ft(n, e);
  }
  return i.tension = function(n) {
    return t(+n);
  }, i;
})(0);
function pt(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
pt.prototype = {
  areaStart: Q,
  areaEnd: Q,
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
        V(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return new pt(n, e);
  }
  return i.tension = function(n) {
    return t(+n);
  }, i;
})(0);
function dt(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
dt.prototype = {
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
        V(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return new dt(n, e);
  }
  return i.tension = function(n) {
    return t(+n);
  }, i;
})(0);
function yt(t, e, i) {
  var n = t._x1, r = t._y1, s = t._x2, o = t._y2;
  if (t._l01_a > Pt) {
    var a = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, l = 3 * t._l01_a * (t._l01_a + t._l12_a);
    n = (n * a - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / l, r = (r * a - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / l;
  }
  if (t._l23_a > Pt) {
    var u = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, h = 3 * t._l23_a * (t._l23_a + t._l12_a);
    s = (s * u + t._x1 * t._l23_2a - e * t._l12_2a) / h, o = (o * u + t._y1 * t._l23_2a - i * t._l12_2a) / h;
  }
  t._context.bezierCurveTo(n, r, s, o, t._x2, t._y2);
}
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
        yt(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return e ? new Lt(n, e) : new ft(n, 0);
  }
  return i.alpha = function(n) {
    return t(+n);
  }, i;
})(0.5);
function Ht(t, e) {
  this._context = t, this._alpha = e;
}
Ht.prototype = {
  areaStart: Q,
  areaEnd: Q,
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
        yt(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return e ? new Ht(n, e) : new pt(n, 0);
  }
  return i.alpha = function(n) {
    return t(+n);
  }, i;
})(0.5);
function Wt(t, e) {
  this._context = t, this._alpha = e;
}
Wt.prototype = {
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
        yt(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return e ? new Wt(n, e) : new dt(n, 0);
  }
  return i.alpha = function(n) {
    return t(+n);
  }, i;
})(0.5);
function jt(t) {
  return t < 0 ? -1 : 1;
}
function Ct(t, e, i) {
  var n = t._x1 - t._x0, r = e - t._x1, s = (t._y1 - t._y0) / (n || r < 0 && -0), o = (i - t._y1) / (r || n < 0 && -0), a = (s * r + o * n) / (n + r);
  return (jt(s) + jt(o)) * Math.min(Math.abs(s), Math.abs(o), 0.5 * Math.abs(a)) || 0;
}
function Nt(t, e) {
  var i = t._x1 - t._x0;
  return i ? (3 * (t._y1 - t._y0) / i - e) / 2 : e;
}
function J(t, e, i) {
  var n = t._x0, r = t._y0, s = t._x1, o = t._y1, a = (s - n) / 3;
  t._context.bezierCurveTo(n + a, r + a * e, s - a, o - a * i, s, o);
}
function ot(t) {
  this._context = t;
}
ot.prototype = {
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
        J(this, this._t0, Nt(this, this._t0));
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
          this._point = 3, J(this, Nt(this, i = Ct(this, t, e)), i);
          break;
        default:
          J(this, this._t0, i = Ct(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = i;
    }
  }
};
Object.create(ot.prototype).point = function(t, e) {
  ot.prototype.point.call(this, e, t);
};
const Tt = [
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
function Zt(t) {
  let e = t.split(`
`).filter((n) => n.indexOf(":: ") === -1).join(`
`);
  e = e.replace(/:LOGBOOK:[\s\S]*?:END:/m, "");
  const i = [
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
  for (const [n, r] of i)
    e = e.replace(n, (s, o) => r + String(o).trim());
  return e.startsWith("> ") && (e = e.replace(/^> /, "💬 ")), e = e.replace(/(?<!`)\{\{renderer.*?\}\}(?!`)/g, "✨ Renderer"), e = e.replace(/(?<!`)\{\{cloze\s+(.*?)\s*\}\}(?!`)/g, "$1"), e = e.replace(/\\begin\{equation\}/gm, "$$$$"), e = e.replace(/\\end\{equation\}/gm, "$$$$"), e = e.replace(/\[#[ABC]\]\s*/g, ""), e = e.replace(/^\s*[-*+]\s+/gm, ""), e = e.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2"), e = e.replace(/\[\[([^\]]*)\]\]/g, "$1"), e = e.replace(/\(\(([^)]*)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\(\([^)]*\)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\[\[[^]]*\]\]\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"), e = e.replace(/(\*\*|__)(.*?)\1/g, "$2"), e = e.replace(/(\*|_)(.*?)\1/g, "$2"), e = e.replace(/~~(.*?)~~/g, "$1"), e = e.replace(/==(.*?)==/g, "$1"), e = e.replace(/`([^`]*)`/g, "$1"), e.trim();
}
function ei(t) {
  const e = t.content ?? "", i = t.properties;
  if (i && i.markMapDisplay === "hidden" || e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const n = Zt(e).replace(/^[#\s]+/, "").trim(), r = Array.isArray(t.children) && t.children.length > 0;
  return n.length > 0 || r;
}
function ct(t) {
  if (!ei(t)) return null;
  const e = Zt(t.content ?? "").replace(/^[#\s]+/, "").trim(), i = t.collapsed === !0, n = [];
  if (!i && Array.isArray(t.children))
    for (const r of t.children) {
      const s = ct(r);
      s && n.push(s);
    }
  return !e && n.length === 0 ? null : { title: e || " ", uuid: t.uuid ?? null, children: n };
}
function ii(t) {
  return { width: Math.min(320, Math.max(40, t.length * 7.5 + 16)), height: 28 };
}
function Qt(t, e, i) {
  const { width: n, height: r } = ii(t.title);
  return {
    title: t.title,
    uuid: t.uuid,
    width: n,
    height: r,
    depth: e,
    branch: i,
    children: t.children.map(
      (s, o) => Qt(s, e + 1, e === 0 ? o : i)
    )
  };
}
const tt = 12, Ot = 60;
function ni(t) {
  const e = zt({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (a) => [a.data.height + tt, a.data.width + Ot],
    spacing: (a, l) => a.parent === l.parent ? 0 : Ot / 2
  }), i = e.hierarchy(t);
  e(i);
  const n = [];
  let r = 1 / 0, s = -1 / 0, o = -1 / 0;
  return i.each((a) => {
    const l = a.y, u = a.x;
    n.push({ node: a.data, cx: l, cy: u }), r = Math.min(r, u - (a.data.height + tt) / 2), s = Math.max(s, u + (a.data.height + tt) / 2), o = Math.max(o, l + a.data.width);
  }), { nodes: n, width: o, height: s - r };
}
const ri = ti().x((t) => t[0]).y((t) => t[1]);
function si(t, e, i, n) {
  const r = String(ri({ source: [t, e], target: [i, n] })), s = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    r
  );
  if (!s) return [];
  const o = s.slice(1).map(Number);
  return [
    { type: "move", x: o[0] - t, y: o[1] - e },
    { type: "cubic", x1: o[2] - t, y1: o[3] - e, x2: o[4] - t, y2: o[5] - e, x: o[6] - t, y: o[7] - e }
  ];
}
k.ready(async () => {
  const t = k.state(null), e = k.state(!1), i = k.state({});
  async function n() {
    e.value = !0;
    try {
      const r = await k.Editor.getCurrentBlock();
      if (r?.uuid) {
        const a = await k.Editor.getBlockTree(r.uuid), l = a ? ct(a) : null;
        t.value = l, e.value = !1;
        return;
      }
      const s = await k.Editor.getCurrentPageBlocksTree(), o = [];
      for (const a of s ?? []) {
        const l = ct(a);
        l && o.push(l);
      }
      if (o.length === 0)
        t.value = null;
      else if (o.length === 1)
        t.value = o[0];
      else {
        const a = await k.Editor.getCurrentPage();
        t.value = {
          title: a?.name ?? "page",
          uuid: null,
          children: o
        };
      }
    } catch {
      t.value = null;
    }
    e.value = !1;
  }
  await k.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    () => {
      n();
    }
  ), k.App.onGraphChanged(() => {
    n();
  }), await k.UI.popup({ key: "main", title: "Markmap" }, () => {
    const r = t.value;
    if (!r)
      return $.column({ gap: 8, padding: 12 }, [
        $.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    const s = i.value, o = /* @__PURE__ */ new Map(), a = (f) => {
      f.uuid && o.set(f.uuid, f.children.length);
      for (const A of f.children) a(A);
    };
    a(r);
    const l = (f) => ({
      ...f,
      children: f.uuid && s[f.uuid] ? [] : f.children.map(l)
    }), u = Qt(l(r), 0, 0), { nodes: h } = ni(u), p = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
    for (const f of h) {
      p.set(f.node, f);
      for (const A of f.node.children)
        h.find((B) => B.node === A) && d.set(A, f);
    }
    let g = 1 / 0;
    for (const f of h) g = Math.min(g, f.cy - f.node.height / 2);
    const m = -g + 8, v = 8, E = [];
    for (const f of h) {
      const A = Tt[f.node.branch % Tt.length];
      f.cx + v, f.cy + m;
      const j = d.get(f.node);
      if (j) {
        const q = j.cx + v + j.node.width, M = j.cy + m, Vt = f.cx + v, Ft = f.cy + m, gt = si(q, M, Vt, Ft);
        gt.length > 0 && E.push(
          $.path({
            key: `edge-${f.cx}-${f.cy}`,
            x: q,
            y: M,
            commands: gt,
            stroke: A,
            strokeWidth: 1.5
          })
        );
      }
      if (E.push(
        $.positioned({
          key: `node-${f.node.uuid ?? `${f.cx}-${f.cy}`}`,
          x: f.cx + v,
          y: f.cy + m - f.node.height / 2,
          child: $.button({
            label: f.node.title,
            variant: "ghost",
            onPress: () => {
              f.node.uuid && k.App.navigate({ kind: "block", uuid: f.node.uuid });
            }
          })
        })
      ), (f.node.uuid && o.get(f.node.uuid) || 0) > 0 && f.node.uuid) {
        const q = f.node.uuid, M = s[q] === !0;
        E.push(
          $.positioned({
            key: `toggle-${q}`,
            x: f.cx + v + f.node.width + 2,
            y: f.cy + m - 9,
            child: $.button({
              label: M ? "●" : "○",
              variant: "ghost",
              onPress: () => {
                i.value = { ...i.value, [q]: !M };
              }
            })
          })
        );
      }
    }
    return $.scroll(
      $.canvas({ children: E })
    );
  }), await n();
});
export {
  oi as run
};
