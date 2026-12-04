const Mt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class B extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const xe = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function a(t) {
  throw new B(t);
}
function T(t) {
  let e = 0;
  for (const i of t) {
    const n = i.codePointAt(0);
    n >= 55296 && n <= 57343 && a("Invalid_request"), e += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return e;
}
function b(t) {
  let e = 0, i = 0;
  const n = /* @__PURE__ */ new Set();
  function s(o) {
    const l = T(o);
    return i += l, (l > 32768 || i > 65536) && a("Resource_limit"), o;
  }
  function r(o, l) {
    if ((++e > 4096 || l > 16 || (i += 16) > 65536) && a("Resource_limit"), o === null) return null;
    if (typeof o == "boolean") return o;
    if (typeof o == "string") return s(o);
    if (typeof o == "number")
      return Number.isFinite(o) || a("Invalid_request"), o;
    (typeof o != "object" || n.has(o)) && a("Invalid_request");
    const c = Array.isArray(o), h = Object.getPrototypeOf(o);
    (c ? h !== Array.prototype : h !== Object.prototype && h !== null) && a("Invalid_request"), n.add(o);
    try {
      const u = Object.getOwnPropertyDescriptors(o);
      if (Reflect.ownKeys(u).some((g) => typeof g != "string") && a("Invalid_request"), c)
        return o.length > 4096 && a("Resource_limit"), Object.keys(u).length !== o.length + 1 && a("Invalid_request"), Array.from({ length: o.length }, (g, m) => {
          const S = u[String(m)];
          return (!S || !("value" in S)) && a("Invalid_request"), r(S.value, l + 1);
        });
      const y = /* @__PURE__ */ Object.create(null);
      for (const g of Object.keys(u)) {
        const m = u[g];
        "value" in m || a("Invalid_request"), y[s(g)] = r(m.value, l + 1);
      }
      return y;
    } finally {
      n.delete(o);
    }
  }
  return r(t, 0);
}
function k(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && a("Invalid_request"), t;
  if (typeof t == "string")
    return b(t), t.length || a("Invalid_request"), t;
  const e = b(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && a("Invalid_request"), { uuid: e.uuid };
}
function zt(t) {
  if (t === void 0) return !1;
  const e = b(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((i) => i !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && a("Invalid_request"), e.includeChildren === !0;
}
function ke(t) {
  typeof t != "string" && a("Invalid_request"), b(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || a("Invalid_request"), e;
}
function O(t) {
  return new Proxy(Object.freeze(t), {
    get(e, i, n) {
      if (i !== "then")
        return typeof i == "string" && !Object.prototype.hasOwnProperty.call(e, i) && a("Unsupported"), Reflect.get(e, i, n);
    }
  });
}
function yt(t) {
  const e = b(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
  for (const [i, n] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(i) && a("Unsupported"), i === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && a("Invalid_request") : (!["before", "sibling", "start", "end"].includes(i) || typeof n != "boolean") && a("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && a("Invalid_request"), e;
}
function K(t, e = !1) {
  const i = b(t);
  (!i || typeof i != "object" || Array.isArray(i)) && a("Invalid_request");
  const n = Object.entries(i);
  n.length > 32 && a("Resource_limit");
  for (const [s, r] of n)
    ot(s), r === null ? e || a("Invalid_request") : typeof r != "string" && typeof r != "number" && typeof r != "boolean" && a("Unsupported");
  return Object.fromEntries(n);
}
function ve(t) {
  const e = b(t);
  (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
  for (const [i, n] of Object.entries(e))
    (i === "uuid" || i === "customUUID") && a("Unsupported"), (!["before", "sibling", "keepUUID"].includes(i) || typeof n != "boolean") && a("Invalid_request"), i === "keepUUID" && n && a("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function we(t) {
  const e = b(t);
  let i = 0, n = 0;
  const s = (r) => {
    ++i > 32 && a("Resource_limit"), (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
    for (const l of Object.keys(r))
      (l === "uuid" || l === "customUUID") && a("Unsupported"), ["content", "properties", "children"].includes(l) || a("Invalid_request");
    typeof r.content != "string" && a("Invalid_request");
    const o = K(
      "properties" in r ? r.properties : {}
    );
    return n += Object.keys(o).length, n > 32 && a("Resource_limit"), "children" in r && !Array.isArray(r.children) && a("Invalid_request"), {
      content: z(r.content),
      properties: o,
      children: Array.isArray(r.children) ? r.children.map(s) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(s);
}
function Rt(t) {
  const e = b(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((i) => i !== "properties")) && a("Invalid_request"), K("properties" in e ? e.properties : {});
}
function ot(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && a("Invalid_request"), T(t) > 64 && a("Resource_limit"), t;
}
function z(t) {
  return typeof t != "string" && a("Invalid_request"), b(t);
}
function Ie(t, e, i = !1) {
  if (t === void 0) return;
  const n = b(t);
  (!n || typeof n != "object" || Array.isArray(n)) && a("Invalid_request");
  for (const [s, r] of Object.entries(n))
    e.includes(s) || a("Invalid_request"), i && typeof r != "boolean" && a("Invalid_request"), (!i || r !== !1) && a("Unsupported");
}
function Ae(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || a("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > Mt.length || e.some((i) => !Mt.includes(i)) || new Set(e).size !== e.length) && a("Invalid_request"), O({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let J = null, at = null, xt = !1, G = !1;
const H = /* @__PURE__ */ new Set(), kt = [], lt = [];
let vt = 0;
function St(t) {
  return H.add(t), Promise.prototype.then.call(
    t,
    () => H.delete(t),
    () => H.delete(t)
  ), t;
}
class Ee extends Promise {
  then(e, i) {
    return St(super.then(e, i));
  }
}
function d(t) {
  if (!J) return Promise.reject(new B("Invalid_request"));
  const e = t(J).catch((i) => {
    throw typeof i == "string" && xe.has(i) ? new B(i) : i;
  });
  return St(e);
}
function Se(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new B("Unsupported")) : xt ? t === void 0 ? Promise.resolve() : Promise.reject(new B("Unsupported")) : new Ee(
    (e, i) => kt.push({ callback: t, resolve: e, reject: i })
  );
}
function W(t, e) {
  const i = e.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && a("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(b(n));
  }).join(" ");
  vt += T(i), (vt > 8192 || lt.length >= 32) && a("Resource_limit"), lt.push({ level: t, text: i });
}
function Ut(t, ...e) {
  (typeof t != "string" || !t.length) && a("Invalid_request");
  const i = b({ query: t, inputs: e });
  return d(
    (n) => n.datascriptQuery(i.query, i.inputs)
  );
}
const ee = /* @__PURE__ */ new Map(), Xt = /* @__PURE__ */ new Map();
function Pe(t) {
  return d(
    (e) => e.allocateCallback(
      (i, n) => tt(i, async () => (await t(n ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && a("Invalid_request"), e.slot));
}
function $e(t, e, i) {
  i.set(t, e);
  let n = Xt.get(t);
  return n || (n = Pe((s) => {
    const r = ee.get(t);
    if (r) return r(s);
  }), Xt.set(t, n)), n;
}
function Pt(t) {
  for (const [e, i] of t) ee.set(e, i);
}
async function F(t, e, i, n) {
  if (e > 64 && a("Resource_limit"), t !== null && typeof t == "object" && $t.has(t))
    return F(t.value, e, i, n);
  if (typeof t == "function")
    return { slot: await $e(i.join("/"), t, n) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return T(t) > 65536 && a("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || a("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && a("Resource_limit");
    const s = [];
    for (let r = 0; r < t.length; r++)
      s.push(await F(t[r], e + 1, [...i, String(r)], n));
    return s;
  }
  if (typeof t == "object") {
    const s = Object.getPrototypeOf(t);
    s !== Object.prototype && s !== null && a("Invalid_request");
    const r = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t))
      T(o) > 128 && a("Resource_limit"), r[o] = await F(
        t[o],
        e + 1,
        [...i, o],
        n
      );
    return r;
  }
  a("Invalid_request");
}
const wt = /* @__PURE__ */ new Map();
let gt = !1;
function qe() {
  if (gt || wt.size === 0) return;
  gt = !0;
  const t = Promise.resolve().then(async () => {
    gt = !1;
    for (const [e, i] of wt)
      try {
        const n = /* @__PURE__ */ new Map(), s = await F(await i(), 0, [e], n);
        await d((r) => r.setUiTree(e, s)), Pt(n);
      } catch (n) {
        if (n instanceof B && n.code === "Invalid_request")
          return;
        W("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  St(t);
}
const $t = /* @__PURE__ */ new WeakSet();
function je(t) {
  let e = t;
  const i = {
    get value() {
      return e;
    },
    set value(n) {
      Object.is(n, e) || (e = n, qe());
    }
  };
  return $t.add(i), i;
}
function Ce(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && a("Invalid_request"), T(t) > 64 && a("Resource_limit"), t;
}
function C(t, e, i) {
  for (const n of Object.keys(t))
    e.includes(n) || a("Invalid_request");
  typeof i != "string" && a("Invalid_request");
}
function E(t, e) {
  return Object.freeze({ type: t, ...e });
}
const w = O({
  text(t) {
    return typeof t == "string" ? E("text", { content: t }) : (C(t, ["content", "size", "weight", "color", "mono", "align"], "text"), E("text", t));
  },
  button(t) {
    return C(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && a("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && a("Invalid_request"), E("button", t);
  },
  input(t) {
    return C(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && a("Invalid_request"), E("text-input", t);
  },
  checkbox(t) {
    return C(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && a("Invalid_request"), E("checkbox", t);
  },
  link(t) {
    return C(t, ["label", "url"], "link"), E("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? E("column", { children: t }) : (C(t, ["gap", "padding", "cross", "background", "children"], "column"), E("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? E("row", { children: t }) : (C(t, ["gap", "padding", "cross", "background", "children"], "row"), E("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return E("grid", { columns: 1, children: t });
    C(t, ["columns", "gap", "padding", "children"], "grid");
    const i = t.columns;
    return typeof i != "number" && !(i !== null && typeof i == "object" && $t.has(i)) && a("Invalid_request"), E("grid", { ...t, children: e ?? t.children });
  },
  scroll(t) {
    return E("scroll", { child: t });
  },
  divider() {
    return E("divider", {});
  },
  spacer(t) {
    return E("spacer", t === void 0 ? {} : { size: t });
  },
  progress(t) {
    return E("progress", { value: t });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(t, e) {
    return Array.isArray(t) ? E("canvas", { children: t }) : (C(t, ["children", "background", "offsetX", "offsetY", "scale", "onPointer", "onViewport"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function") && a("Invalid_request"), E("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return C(t, ["key", "x", "y", "child"], "positioned"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return C(
      t,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...t });
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return C(t, ["uuid", "editable"], "block"), E("block", t);
  }
});
function Dt(t, e, i) {
  if (!G) return Promise.reject(new B("Unsupported"));
  typeof i != "function" && a("Invalid_request");
  const n = b(e);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && a("Invalid_request"), t === "shortcut" && typeof n.binding != "string" && a("Invalid_request");
  const s = {
    kind: t,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.binding == "string" && (s.binding = n.binding), d(
    (r) => r.registerChrome(
      b(s),
      (o) => tt(o, async () => (await i(), []))
    )
  );
}
function Gt(t) {
  const e = b(t);
  (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
  const i = e.kind, n = Object.keys(e);
  if (i === "page") {
    const s = e.title, r = e.uuid;
    if (typeof s == "string" && s.length > 0 && n.length === 2)
      return { kind: i, title: s };
    if (typeof r == "string" && n.length === 2) return { kind: i, uuid: r };
    a("Invalid_request");
  }
  if (i === "block") {
    const s = e.uuid;
    if (typeof s == "string" && n.length === 2) return { kind: i, uuid: s };
    a("Invalid_request");
  }
  if (i === "journal") {
    const s = e.date;
    if (typeof s == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(s))
      return { kind: i, date: s };
    a("Invalid_request");
  }
  a("Invalid_request");
}
const Ht = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, Lt = { settings: !1, theme: !1, graph: !1, key: !1 };
function rt(t, e) {
  return typeof e != "function" && a("Invalid_request"), Ht[t].push(e), Lt[t] ? Promise.resolve() : d(
    (i) => i.subscribeEvent(
      t,
      (n, s) => tt(n, async () => {
        const r = b(s);
        for (const o of Ht[t]) await o(r);
        return [];
      })
    )
  ).then(() => {
    Lt[t] = !0;
  });
}
async function Yt(t, e, i) {
  typeof i != "function" && a("Invalid_request");
  const n = b(e);
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length) && a("Invalid_request"), (T(n.key) > 64 || T(n.title) > 128) && a("Resource_limit");
  const s = n.key, r = { key: s, title: n.title, kind: t };
  await d((c) => c.registerSurface(r)), wt.set(s, i);
  const o = /* @__PURE__ */ new Map(), l = await F(await i(), 0, [s], o);
  await d((c) => c.setUiTree(s, l)), Pt(o);
}
const I = O({
  ready: Se,
  get baseInfo() {
    return at || a("Invalid_request"), at;
  },
  Editor: O({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && a("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await d((i) => i.setBulletThreading(e));
    },
    insertBatchBlock(t, e, i = {}) {
      const n = k(t), s = we(e), r = ve(i);
      return d((o) => o.insertBatchBlock(n, s, r));
    },
    prependBlockInPage(t, e, i = {}) {
      const n = k(t), s = z(e), r = Rt(i);
      return d(
        (o) => o.insertPageBlock(n, s, "prepend", r)
      );
    },
    appendBlockInPage(t, e, i = {}) {
      const n = k(t), s = z(e), r = Rt(i);
      return d(
        (o) => o.insertPageBlock(n, s, "append", r)
      );
    },
    patchBlockProperties(t, e) {
      const i = k(t), n = K(e, !0);
      return d((s) => s.patchBlockProperties(i, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const i = k(t), n = K(e);
      return d((s) => s.patchBlockProperties(i, n)).then(
        () => {
        }
      );
    },
    createBlock(t, e, i = {}) {
      const n = k(t), s = z(e), r = b(i);
      (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
      const { properties: o = {}, ...l } = r, c = K(o), h = yt(l);
      return d(
        (u) => u.createBlockWithProperties(n, s, h, c)
      );
    },
    getCurrentPageBlocksTree() {
      return d((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return d((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const i = k(t), n = ke(e);
      return d((s) => s.getBlockProperty(i, n));
    },
    getPageProperties(t) {
      const e = k(t);
      return d((i) => i.getPageProperties(e));
    },
    getTodayPage() {
      return d((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && a("Unsupported"), d((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = k(t);
      return d((i) => i.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = k(t);
      return d((i) => i.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = k(t);
      return d((i) => i.removeBlock(e));
    },
    moveBlock(t, e, i = {}) {
      const n = k(t), s = k(e), r = b(i);
      return (!r || typeof r != "object" || Array.isArray(r) || Object.entries(r).some(
        ([o, l]) => !["before", "children"].includes(o) || typeof l != "boolean"
      ) || r.before && r.children) && a("Invalid_request"), d((o) => o.moveBlock(n, s, r));
    },
    createPage(t, e, i = {}) {
      const n = z(t), s = b(i);
      if (n.trim() || a("Invalid_request"), e !== void 0) {
        const r = b(e);
        (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request"), Object.keys(r).length && a("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && a("Invalid_request");
      for (const [r, o] of Object.entries(s))
        r === "customUUID" ? (typeof o != "string" && a("Invalid_request"), yt({ customUUID: o })) : r === "redirect" ? o !== !1 && a("Unsupported") : ["journal", "class", "schema"].includes(r) ? a("Unsupported") : a("Invalid_request");
      return d((r) => r.createPage(n, s));
    },
    renamePage(t, e) {
      const i = k(t), n = z(e);
      return n.trim() || a("Invalid_request"), d((s) => s.renamePage(i, n));
    },
    deletePage(t) {
      const e = k(t);
      return d((i) => i.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = k(t);
      return d((i) => i.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = k(t);
      return d((i) => i.getSiblingBlock("next", e));
    },
    async checkEditing() {
      return (await d((t) => t.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await d((t) => t.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => d((t) => t.getCurrentBlock()),
    getCurrentPage: () => d((t) => t.getCurrentPage()),
    getBlock(t, e) {
      const i = zt(e), n = k(t);
      return d(
        (s) => i ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(t, e) {
      zt(e) && a("Unsupported");
      const i = k(t);
      return d((n) => n.getPage(i));
    },
    getBlockProperties(t) {
      const e = k(t);
      return d((i) => i.getBlockProperties(e));
    },
    insertBlock(t, e, i) {
      const n = k(t), s = z(e), r = yt(i);
      return d((o) => o.insertBlock(n, s, r));
    },
    updateBlock(t, e, i = {}) {
      const n = k(t), s = z(e), r = b(i);
      (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
      for (const l of Object.keys(r))
        l === "schema" && a("Unsupported"), l !== "properties" && a("Invalid_request");
      const o = "properties" in r ? r.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request"), Object.keys(o).length > 32 && a("Resource_limit");
      for (const [l, c] of Object.entries(o))
        ot(l), c !== null && !["string", "number", "boolean"].includes(typeof c) && a("Unsupported");
      return d(
        (l) => l.updateBlock(
          n,
          s,
          o
        )
      );
    },
    upsertBlockProperty(t, e, i, n) {
      const s = k(t), r = ot(e), o = b(i);
      return o === null && a("Invalid_request"), typeof o != "string" && typeof o != "number" && typeof o != "boolean" && a("Unsupported"), Ie(n, ["reset", "entityId"], !0), d((l) => l.upsertBlockProperty(s, r, o));
    },
    removeBlockProperty(t, e) {
      const i = k(t), n = ot(e);
      return d((s) => s.removeBlockProperty(i, n));
    },
    getPageLinkedReferences(t) {
      const e = k(t);
      return d((i) => i.getPageLinkedReferences(e));
    }
  }),
  DB: O({
    q: Ut,
    datascriptQuery: Ut
  }),
  state: je,
  ui: w,
  useSettingsSchema(t) {
    if (!G) return Promise.reject(new B("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && a("Invalid_request");
    const e = t.map((i) => {
      const n = b(i);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && a("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && a("Invalid_request"), n;
    });
    return d((i) => i.useSettingsSchema(e));
  },
  Settings: O({
    async all() {
      const t = await d((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request"), t;
    },
    async get(t) {
      const e = await d((n) => n.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
      const i = e;
      return Object.prototype.hasOwnProperty.call(i, t) ? i[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && a("Invalid_request");
      const i = b(e);
      return typeof i != "boolean" && typeof i != "number" && typeof i != "string" && a("Unsupported"), d((n) => n.updateSetting(t, i));
    }
  }),
  UI: O({
    registerPanel(t) {
      if (!G) return Promise.reject(new B("Unsupported"));
      const e = b(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && a("Invalid_request"), (T(e.key) > 64 || T(e.title) > 128) && a("Resource_limit");
      const i = { key: e.key, title: e.title };
      return d((n) => n.registerSurface(i));
    },
    async setTree(t, e) {
      const i = Ce(t), n = /* @__PURE__ */ new Map(), s = await F(e, 0, [i], n);
      await d((r) => r.setUiTree(i, s)), Pt(n);
    },
    async panel(t, e) {
      return Yt("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return Yt("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && a("Invalid_request"), await d((i) => i.setSurfaceVisible(t, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(t) {
      return rt("key", t);
    }
  }),
  App: O({
    navigate(t) {
      return d((e) => e.navigate(Gt(t)));
    },
    openInSidebar(t) {
      return d((e) => e.openInSidebar(Gt(t)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return Dt("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return Dt("shortcut", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return rt("settings", t);
    },
    onThemeModeChanged(t) {
      return rt("theme", t);
    },
    onGraphChanged(t) {
      return rt("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const t = b(await d((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request"), t;
    }
  }),
  Commands: O({
    registerEditorCommand(t, e) {
      if (!G) return Promise.reject(new B("Unsupported"));
      typeof e != "function" && a("Invalid_request");
      const i = b(t);
      (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).length !== 2 || typeof i.key != "string" || typeof i.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.label.length || Array.from(i.label).some((s) => {
        const r = s.codePointAt(0);
        return r < 32 || r >= 127 && r <= 159;
      })) && a("Invalid_request"), (T(i.key) > 64 || T(i.label) > 128) && a("Resource_limit");
      const n = { key: i.key, label: i.label };
      return d(
        (s) => s.registerEditorCommand(
          n,
          (r) => tt(r, async () => {
            const o = await e();
            return b(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: I });
Object.defineProperty(globalThis, "console", {
  value: O({
    log: (...t) => W("info", t),
    info: (...t) => W("info", t),
    warn: (...t) => W("warn", t),
    error: (...t) => W("error", t),
    debug: (...t) => W("debug", t)
  })
});
async function tt(t, e) {
  J && a("Invalid_request"), J = t;
  try {
    const i = await e();
    for (; H.size; ) await Promise.all([...H]);
    return i;
  } finally {
    try {
      for (; lt.length; ) {
        const i = lt.shift();
        await d((n) => n.log(i.level, i.text));
      }
      vt = 0;
    } finally {
      J = null;
    }
  }
}
async function $i(t) {
  if (G && a("Invalid_request"), xt) return [];
  G = !0;
  try {
    return await tt(t, async () => {
      at = Ae(await d((i) => i.getPluginInfo())), xt = !0;
      const e = [];
      for (const i of kt.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const n = i.callback?.(at);
            return i.resolve(), n;
          }).then(
            () => i.resolve(),
            (n) => {
              throw i.reject(n), n;
            }
          )
        );
      for (await Promise.all(e); H.size; ) await Promise.all([...H]);
      return [];
    });
  } catch (e) {
    for (const i of kt.splice(0))
      i.reject(e);
    throw e;
  } finally {
    G = !1;
  }
}
function Te(t) {
  var e = 0, i = t.children, n = i && i.length;
  if (!n) e = 1;
  else for (; --n >= 0; ) e += i[n].value;
  t.value = e;
}
function Ne() {
  return this.eachAfter(Te);
}
function Oe(t) {
  var e = this, i, n = [e], s, r, o;
  do
    for (i = n.reverse(), n = []; e = i.pop(); )
      if (t(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
        n.push(s[r]);
  while (n.length);
  return this;
}
function Be(t) {
  for (var e = this, i = [e], n, s; e = i.pop(); )
    if (t(e), n = e.children, n) for (s = n.length - 1; s >= 0; --s)
      i.push(n[s]);
  return this;
}
function Me(t) {
  for (var e = this, i = [e], n = [], s, r, o; e = i.pop(); )
    if (n.push(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
      i.push(s[r]);
  for (; e = n.pop(); )
    t(e);
  return this;
}
function ze(t) {
  return this.eachAfter(function(e) {
    for (var i = +t(e.data) || 0, n = e.children, s = n && n.length; --s >= 0; ) i += n[s].value;
    e.value = i;
  });
}
function Re(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function Ue(t) {
  for (var e = this, i = Xe(e, t), n = [e]; e !== i; )
    e = e.parent, n.push(e);
  for (var s = n.length; t !== i; )
    n.splice(s, 0, t), t = t.parent;
  return n;
}
function Xe(t, e) {
  if (t === e) return t;
  var i = t.ancestors(), n = e.ancestors(), s = null;
  for (t = i.pop(), e = n.pop(); t === e; )
    s = t, t = i.pop(), e = n.pop();
  return s;
}
function De() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function Ge() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function He() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function Le() {
  var t = this, e = [];
  return t.each(function(i) {
    i !== t && e.push({ source: i.parent, target: i });
  }), e;
}
function qt(t, e) {
  var i = new ct(t), n = +t.value && (i.value = t.value), s, r = [i], o, l, c, h;
  for (e == null && (e = We); s = r.pop(); )
    if (n && (s.value = +s.data.value), (l = e(s.data)) && (h = l.length))
      for (s.children = new Array(h), c = h - 1; c >= 0; --c)
        r.push(o = s.children[c] = new ct(l[c])), o.parent = s, o.depth = s.depth + 1;
  return i.eachBefore(Ve);
}
function Ye() {
  return qt(this).eachBefore(Fe);
}
function We(t) {
  return t.children;
}
function Fe(t) {
  t.data = t.data.data;
}
function Ve(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function ct(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
ct.prototype = qt.prototype = {
  constructor: ct,
  count: Ne,
  each: Oe,
  eachAfter: Me,
  eachBefore: Be,
  sum: ze,
  sort: Re,
  path: Ue,
  ancestors: De,
  descendants: Ge,
  leaves: He,
  links: Le,
  copy: Ye
};
const Ze = "2.1.2", Qe = {
  version: Ze
}, { version: Ke } = Qe, Je = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function ne(t) {
  const e = Object.assign({}, Je, t);
  function i(l) {
    const c = e[l];
    return typeof c == "function" ? c : () => c;
  }
  function n(l) {
    const c = o(r(), l, (h) => h.children);
    return c.update(), c.data;
  }
  function s() {
    const l = i("nodeSize"), c = i("spacing");
    return class ie extends qt.prototype.constructor {
      constructor(u) {
        super(u);
      }
      copy() {
        const u = o(this.constructor, this, (y) => y.children);
        return u.each((y) => y.data = y.data.data), u;
      }
      get size() {
        return l(this);
      }
      spacing(u) {
        return c(this, u);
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
        const u = this.ancestors();
        return u[u.length - 1];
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
          (u, y) => ie.maxExtents(u, y.extents),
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
      static maxExtents(u, y) {
        return {
          top: Math.min(u.top, y.top),
          bottom: Math.max(u.bottom, y.bottom),
          left: Math.min(u.left, y.left),
          right: Math.max(u.right, y.right)
        };
      }
    };
  }
  function r() {
    const l = s(), c = i("nodeSize"), h = i("spacing");
    return class extends l {
      constructor(u) {
        super(u), Object.assign(this, {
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
        return c(this.data);
      }
      spacing(u) {
        return h(this.data, u.data);
      }
      get x() {
        return this.data.x;
      }
      set x(u) {
        this.data.x = u;
      }
      get y() {
        return this.data.y;
      }
      set y(u) {
        this.data.y = u;
      }
      update() {
        return se(this), re(this), this;
      }
    };
  }
  function o(l, c, h) {
    const u = (y, g) => {
      const m = new l(y);
      Object.assign(m, {
        parent: g,
        depth: g === null ? 0 : g.depth + 1,
        height: 0,
        length: 1
      });
      const S = h(y) || [];
      return m.children = S.length === 0 ? null : S.map(($) => u($, m)), m.children && Object.assign(m, m.children.reduce(
        ($, q) => ({
          height: Math.max($.height, q.height + 1),
          length: $.length + q.length
        }),
        m
      )), m;
    };
    return u(c, null);
  }
  return Object.assign(n, {
    nodeSize(l) {
      return arguments.length ? (e.nodeSize = l, n) : e.nodeSize;
    },
    spacing(l) {
      return arguments.length ? (e.spacing = l, n) : e.spacing;
    },
    children(l) {
      return arguments.length ? (e.children = l, n) : e.children;
    },
    hierarchy(l, c) {
      const h = typeof c > "u" ? e.children : c;
      return o(s(), l, h);
    },
    dump(l) {
      const c = i("nodeSize"), h = (u) => (y) => {
        const g = u + "  ", m = u + "    ", { x: S, y: $ } = y, q = c(y), p = y.children || [], _ = p.length === 0 ? " " : `,${g}children: [${m}${p.map(h(m)).join(m)}${g}],${u}`;
        return `{ size: [${q.join(", ")}],${g}x: ${S}, y: ${$}${_}},`;
      };
      return h(`
`)(l);
    }
  }), n;
}
ne.version = Ke;
const se = (t, e = 0) => (t.y = e, (t.children || []).reduce((i, n) => {
  const [s, r] = i;
  se(n, t.y + t.ySize);
  const o = (s === 0 ? n.lExt : n.rExt).bottom;
  s !== 0 && ei(t, s, r);
  const l = ci(o, s, r);
  return [s + 1, l];
}, [0, null]), ti(t), li(t), t), re = (t, e, i) => {
  typeof e > "u" && (e = -t.relX - t.prelim, i = 0);
  const n = e + t.relX;
  return t.relX = n + t.prelim - i, t.prelim = 0, t.x = i + t.relX, (t.children || []).forEach((s) => re(s, n, t.x)), t;
}, ti = (t) => {
  (t.children || []).reduce((e, i) => {
    const [n, s] = e, r = n + i.shift, o = s + r + i.change;
    return i.relX += o, [r, o];
  }, [0, 0]);
}, ei = (t, e, i) => {
  const n = t.children[e - 1], s = t.children[e];
  let r = n, o = n.relX, l = s, c = s.relX, h = !0;
  for (; r && l; ) {
    r.bottom > i.lowY && (i = i.next);
    const u = o + r.prelim - (c + l.prelim) + r.xSize / 2 + l.xSize / 2 + r.spacing(l);
    (u > 0 || u < 0 && h) && (c += u, ii(s, u), ni(t, e, i.index, u)), h = !1;
    const y = r.bottom, g = l.bottom;
    y <= g && (r = ri(r), r && (o += r.relX)), y >= g && (l = si(l), l && (c += l.relX));
  }
  !r && l ? oi(t, e, l, c) : r && !l && ai(t, e, r, o);
}, ii = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, ni = (t, e, i, n) => {
  const s = t.children[e], r = e - i;
  if (r > 1) {
    const o = n / r;
    t.children[i + 1].shift += o, s.shift -= o, s.change -= n - o;
  }
}, si = (t) => t.hasChildren ? t.firstChild : t.lThr, ri = (t) => t.hasChildren ? t.lastChild : t.rThr, oi = (t, e, i, n) => {
  const s = t.firstChild, r = s.lExt, o = t.children[e];
  r.lThr = i;
  const l = n - i.relX - s.lExtRelX;
  r.relX += l, r.prelim -= l, s.lExt = o.lExt, s.lExtRelX = o.lExtRelX;
}, ai = (t, e, i, n) => {
  const s = t.children[e], r = s.rExt, o = t.children[e - 1];
  r.rThr = i;
  const l = n - i.relX - s.rExtRelX;
  r.relX += l, r.prelim -= l, s.rExt = o.rExt, s.rExtRelX = o.rExtRelX;
}, li = (t) => {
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
}, ci = (t, e, i) => {
  for (; i !== null && t >= i.lowY; )
    i = i.next;
  return {
    lowY: t,
    index: e,
    next: i
  };
}, Q = Math.PI, It = 2 * Q, D = 1e-6, ui = It - D;
function oe(t) {
  this._ += t[0];
  for (let e = 1, i = t.length; e < i; ++e)
    this._ += arguments[e] + t[e];
}
function hi(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return oe;
  const i = 10 ** e;
  return function(n) {
    this._ += n[0];
    for (let s = 1, r = n.length; s < r; ++s)
      this._ += Math.round(arguments[s] * i) / i + n[s];
  };
}
function ae(t, e, i, n) {
  return t === i && e === n;
}
function fi(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return ae;
  const i = 10 ** e, n = function(s) {
    return Math.round(s * i);
  };
  return function(s, r, o, l) {
    return n(s) === n(o) && n(r) === n(l);
  };
}
class _i {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? oe : hi(e), this._equal = e == null ? ae : fi(e);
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
  quadraticCurveTo(e, i, n, s) {
    this._append`Q${+e},${+i},${this._x1 = +n},${this._y1 = +s}`;
  }
  bezierCurveTo(e, i, n, s, r, o) {
    this._append`C${+e},${+i},${+n},${+s},${this._x1 = +r},${this._y1 = +o}`;
  }
  arcTo(e, i, n, s, r) {
    if (e = +e, i = +i, n = +n, s = +s, r = +r, r < 0) throw new Error(`negative radius: ${r}`);
    let o = this._x1, l = this._y1, c = n - e, h = s - i, u = o - e, y = l - i, g = u * u + y * y;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = i}`;
    else if (g > D) if (!(Math.abs(y * c - h * u) > D) || !r)
      this._append`L${this._x1 = e},${this._y1 = i}`;
    else {
      let m = n - o, S = s - l, $ = c * c + h * h, q = m * m + S * S, p = Math.sqrt($), _ = Math.sqrt(g), v = r * Math.tan((Q - Math.acos(($ + g - q) / (2 * p * _))) / 2), x = v / _, A = v / p;
      Math.abs(x - 1) > D && this._append`L${e + x * u},${i + x * y}`, this._append`A${r},${r},0,0,${+(y * m > u * S)},${this._x1 = e + A * c},${this._y1 = i + A * h}`;
    }
  }
  arc(e, i, n, s, r, o) {
    if (e = +e, i = +i, n = +n, o = !!o, n < 0) throw new Error(`negative radius: ${n}`);
    let l = n * Math.cos(s), c = n * Math.sin(s), h = e + l, u = i + c, y = 1 ^ o, g = o ? s - r : r - s;
    if (this._x1 === null ? this._append`M${h},${u}` : (Math.abs(this._x1 - h) > D || Math.abs(this._y1 - u) > D) && this._append`L${h},${u}`, !!n) {
      if (g < 0 && (g = g % It + It), g > ui)
        this._append`A${n},${n},0,1,${y},${e - l},${i - c}A${n},${n},0,1,${y},${this._x1 = h},${this._y1 = u}`;
      else if (g > D) {
        const m = e + n * Math.cos(r), S = i + n * Math.sin(r);
        if (g >= Q && this._equal(h, u, m, S)) {
          g /= 2;
          let $ = s + g;
          this._append`A${n},${n},0,${+(g >= Q)},${y},${e + n * Math.cos($)},${i + n * Math.sin($)}`;
        }
        this._append`A${n},${n},0,${+(g >= Q)},${y},${this._x1 = m},${this._y1 = S}`;
      }
    }
  }
  rect(e, i, n, s) {
    this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +i}h${n = +n}v${+s}h${-n}Z`;
  }
  toString() {
    return this._;
  }
}
function Wt(t) {
  return function() {
    return t;
  };
}
const Ft = 1e-12;
function di(t) {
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
  }, () => new _i(e);
}
var pi = Array.prototype.slice;
function yi(t) {
  return t[0];
}
function gi(t) {
  return t[1];
}
class bi {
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
function mi(t) {
  return new bi(t, !0);
}
function xi(t) {
  return t.source;
}
function ki(t) {
  return t.target;
}
function vi(t) {
  let e = xi, i = ki, n = yi, s = gi, r = null, o = null, l = di(c);
  function c() {
    let h;
    const u = pi.call(arguments), y = e.apply(this, u), g = i.apply(this, u);
    if (r == null && (o = t(h = l())), o.lineStart(), u[0] = y, o.point(+n.apply(this, u), +s.apply(this, u)), u[0] = g, o.point(+n.apply(this, u), +s.apply(this, u)), o.lineEnd(), h) return o = null, h + "" || null;
  }
  return c.source = function(h) {
    return arguments.length ? (e = h, c) : e;
  }, c.target = function(h) {
    return arguments.length ? (i = h, c) : i;
  }, c.x = function(h) {
    return arguments.length ? (n = typeof h == "function" ? h : Wt(+h), c) : n;
  }, c.y = function(h) {
    return arguments.length ? (s = typeof h == "function" ? h : Wt(+h), c) : s;
  }, c.context = function(h) {
    return arguments.length ? (h == null ? r = o = null : o = t(r = h), c) : r;
  }, c;
}
function wi() {
  return vi(mi);
}
function ut() {
}
function Vt(t, e, i) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + i) / 6
  );
}
function jt(t) {
  this._context = t;
}
jt.prototype = {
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
        Vt(this, this._x1, this._y1);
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
        Vt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function le(t, e) {
  this._basis = new jt(t), this._beta = e;
}
le.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var t = this._x, e = this._y, i = t.length - 1;
    if (i > 0)
      for (var n = t[0], s = e[0], r = t[i] - n, o = e[i] - s, l = -1, c; ++l <= i; )
        c = l / i, this._basis.point(
          this._beta * t[l] + (1 - this._beta) * (n + c * r),
          this._beta * e[l] + (1 - this._beta) * (s + c * o)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(t, e) {
    this._x.push(+t), this._y.push(+e);
  }
};
(function t(e) {
  function i(n) {
    return e === 1 ? new jt(n) : new le(n, e);
  }
  return i.beta = function(n) {
    return t(+n);
  }, i;
})(0.85);
function ht(t, e, i) {
  t._context.bezierCurveTo(
    t._x1 + t._k * (t._x2 - t._x0),
    t._y1 + t._k * (t._y2 - t._y0),
    t._x2 + t._k * (t._x1 - e),
    t._y2 + t._k * (t._y1 - i),
    t._x2,
    t._y2
  );
}
function Ct(t, e) {
  this._context = t, this._k = (1 - e) / 6;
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
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        ht(this, this._x1, this._y1);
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
        ht(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return new Ct(n, e);
  }
  return i.tension = function(n) {
    return t(+n);
  }, i;
})(0);
function Tt(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
Tt.prototype = {
  areaStart: ut,
  areaEnd: ut,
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
        ht(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return new Tt(n, e);
  }
  return i.tension = function(n) {
    return t(+n);
  }, i;
})(0);
function Nt(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
Nt.prototype = {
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
        ht(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return new Nt(n, e);
  }
  return i.tension = function(n) {
    return t(+n);
  }, i;
})(0);
function Ot(t, e, i) {
  var n = t._x1, s = t._y1, r = t._x2, o = t._y2;
  if (t._l01_a > Ft) {
    var l = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, c = 3 * t._l01_a * (t._l01_a + t._l12_a);
    n = (n * l - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / c, s = (s * l - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / c;
  }
  if (t._l23_a > Ft) {
    var h = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, u = 3 * t._l23_a * (t._l23_a + t._l12_a);
    r = (r * h + t._x1 * t._l23_2a - e * t._l12_2a) / u, o = (o * h + t._y1 * t._l23_2a - i * t._l12_2a) / u;
  }
  t._context.bezierCurveTo(n, s, r, o, t._x2, t._y2);
}
function ce(t, e) {
  this._context = t, this._alpha = e;
}
ce.prototype = {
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
        Ot(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return e ? new ce(n, e) : new Ct(n, 0);
  }
  return i.alpha = function(n) {
    return t(+n);
  }, i;
})(0.5);
function ue(t, e) {
  this._context = t, this._alpha = e;
}
ue.prototype = {
  areaStart: ut,
  areaEnd: ut,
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
        Ot(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return e ? new ue(n, e) : new Tt(n, 0);
  }
  return i.alpha = function(n) {
    return t(+n);
  }, i;
})(0.5);
function he(t, e) {
  this._context = t, this._alpha = e;
}
he.prototype = {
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
        Ot(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function i(n) {
    return e ? new he(n, e) : new Nt(n, 0);
  }
  return i.alpha = function(n) {
    return t(+n);
  }, i;
})(0.5);
function Zt(t) {
  return t < 0 ? -1 : 1;
}
function Qt(t, e, i) {
  var n = t._x1 - t._x0, s = e - t._x1, r = (t._y1 - t._y0) / (n || s < 0 && -0), o = (i - t._y1) / (s || n < 0 && -0), l = (r * s + o * n) / (n + s);
  return (Zt(r) + Zt(o)) * Math.min(Math.abs(r), Math.abs(o), 0.5 * Math.abs(l)) || 0;
}
function Kt(t, e) {
  var i = t._x1 - t._x0;
  return i ? (3 * (t._y1 - t._y0) / i - e) / 2 : e;
}
function bt(t, e, i) {
  var n = t._x0, s = t._y0, r = t._x1, o = t._y1, l = (r - n) / 3;
  t._context.bezierCurveTo(n + l, s + l * e, r - l, o - l * i, r, o);
}
function At(t) {
  this._context = t;
}
At.prototype = {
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
        bt(this, this._t0, Kt(this, this._t0));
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
          this._point = 3, bt(this, Kt(this, i = Qt(this, t, e)), i);
          break;
        default:
          bt(this, this._t0, i = Qt(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = i;
    }
  }
};
Object.create(At.prototype).point = function(t, e) {
  At.prototype.point.call(this, e, t);
};
const Jt = [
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
], Y = [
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
];
function fe(t) {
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
  for (const [n, s] of i)
    e = e.replace(n, (r, o) => s + String(o).trim());
  return e.startsWith("> ") && (e = e.replace(/^> /, "💬 ")), e = e.replace(/(?<!`)\{\{renderer.*?\}\}(?!`)/g, "✨ Renderer"), e = e.replace(/(?<!`)\{\{cloze\s+(.*?)\s*\}\}(?!`)/g, "$1"), e = e.replace(/\\begin\{equation\}/gm, "$$$$"), e = e.replace(/\\end\{equation\}/gm, "$$$$"), e = e.replace(/\[#[ABC]\]\s*/g, ""), e = e.replace(/^\s*[-*+]\s+/gm, ""), e = e.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2"), e = e.replace(/\[\[([^\]]*)\]\]/g, "$1"), e = e.replace(/\(\(([^)]*)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\(\([^)]*\)\)\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\(\[\[[^]]*\]\]\)/g, "$1"), e = e.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"), e = e.replace(/(\*\*|__)(.*?)\1/g, "$2"), e = e.replace(/(\*|_)(.*?)\1/g, "$2"), e = e.replace(/~~(.*?)~~/g, "$1"), e = e.replace(/==(.*?)==/g, "$1"), e = e.replace(/`([^`]*)`/g, "$1"), e.trim();
}
function Ii(t) {
  const e = t.content ?? "", i = t.properties;
  if (i) {
    for (const r of Object.keys(i))
      if (r.toLowerCase().indexOf("markmapdisplay") !== -1 && i[r] === "hidden")
        return !1;
  }
  if (e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const n = fe(e).replace(/^[#\s]+/, "").trim(), s = Array.isArray(t.children) && t.children.length > 0;
  return n.length > 0 || s;
}
function Et(t) {
  if (!Ii(t)) return null;
  const e = fe(t.content ?? "").replace(/^[#\s]+/, "").trim(), i = t.collapsed === !0, n = [];
  if (!i && Array.isArray(t.children))
    for (const s of t.children) {
      const r = Et(s);
      r && n.push(r);
    }
  return !e && n.length === 0 ? null : { title: e || " ", uuid: t.uuid ?? null, children: n };
}
function Ai(t) {
  return { width: Math.min(320, Math.max(40, t.length * 7.5 + 16)), height: 28 };
}
function _e(t, e, i) {
  const { width: n, height: s } = Ai(t.title);
  return {
    title: t.title,
    uuid: t.uuid,
    width: n,
    height: s,
    depth: e,
    branch: i,
    children: t.children.map(
      (r, o) => _e(r, e + 1, e === 0 ? o : i)
    )
  };
}
const mt = 12, te = 60;
function Ei(t) {
  const e = ne({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (l) => [l.data.height + mt, l.data.width + te],
    spacing: (l, c) => l.parent === c.parent ? 0 : te / 2
  }), i = e.hierarchy(t);
  e(i);
  const n = [];
  let s = 1 / 0, r = -1 / 0, o = -1 / 0;
  return i.each((l) => {
    const c = l.y, h = l.x;
    n.push({ node: l.data, cx: c, cy: h }), s = Math.min(s, h - (l.data.height + mt) / 2), r = Math.max(r, h + (l.data.height + mt) / 2), o = Math.max(o, c + l.data.width);
  }), { nodes: n, width: o, height: r - s };
}
const Si = wi().x((t) => t[0]).y((t) => t[1]);
function Pi(t, e, i, n) {
  const s = String(Si({ source: [t, e], target: [i, n] })), r = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    s
  );
  if (!r) return [];
  const o = r.slice(1).map(Number);
  return [
    { type: "move", x: o[0] - t, y: o[1] - e },
    { type: "cubic", x1: o[2] - t, y1: o[3] - e, x2: o[4] - t, y2: o[5] - e, x: o[6] - t, y: o[7] - e }
  ];
}
I.ready(async () => {
  const t = I.state(null), e = I.state(!1), i = I.state({}), n = I.state("light-gray");
  I.Settings.get("markmapTheme").then((p) => {
    typeof p == "string" && Y.some((_) => _.key === p) && (n.value = p);
  });
  const s = { offsetX: 0, offsetY: 0, scale: 1 }, r = I.state(0), o = I.state(null);
  async function l() {
    e.value = !0;
    try {
      const p = await I.Editor.getCurrentBlock();
      if (p?.uuid) {
        const x = await I.Editor.getBlockTree(p.uuid), A = x ? Et(x) : null;
        t.value = A, e.value = !1;
        return;
      }
      const _ = await I.Editor.getCurrentPageBlocksTree(), v = [];
      for (const x of _ ?? []) {
        const A = Et(x);
        A && v.push(A);
      }
      if (v.length === 0)
        t.value = null;
      else if (v.length === 1)
        t.value = v[0];
      else {
        const x = await I.Editor.getCurrentPage();
        t.value = {
          title: x?.name ?? "page",
          uuid: null,
          children: v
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
      l();
    }
  ), await I.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "mod+m" },
    () => {
      l();
    }
  ), I.App.onGraphChanged(() => {
    l();
  });
  let c = /* @__PURE__ */ new Map();
  const h = (p) => {
    c = /* @__PURE__ */ new Map();
    const _ = (v, x) => {
      v.uuid && c.set(v.uuid, { node: v, parent: x });
      for (const A of v.children) _(A, v);
    };
    _(p, null);
  }, u = (p) => {
    s.scale = Math.min(4, Math.max(0.2, s.scale * p)), r.value += 1;
  }, y = 720, g = 480;
  let m = { width: 400, height: 200 };
  const S = () => {
    const p = Math.min(
      2,
      Math.max(0.2, Math.min(y / m.width, g / m.height))
    );
    s.scale = p, s.offsetX = 8, s.offsetY = 8, r.value += 1;
  }, $ = (p) => {
    const _ = t.value;
    if (!_) return;
    const v = {}, x = (A, R) => {
      R >= p && A.uuid && A.children.length > 0 && (v[A.uuid] = !0);
      for (const et of A.children) x(et, R + 1);
    };
    x(_, 0), i.value = v;
  }, q = (p) => {
    const _ = t.value;
    if (!_) return;
    const v = o.value;
    if (!v) {
      _.uuid ? o.value = _.uuid : _.children[0]?.uuid && (o.value = _.children[0].uuid ?? null);
      return;
    }
    const x = c.get(v);
    if (x) {
      if (p === "parent" && x.parent?.uuid)
        o.value = x.parent.uuid;
      else if (p === "child" && x.node.children[0]?.uuid)
        o.value = x.node.children[0].uuid ?? null;
      else if ((p === "next" || p === "prev") && x.parent) {
        const A = x.parent.children, R = A.findIndex((ft) => ft.uuid === v), U = A[R + (p === "next" ? 1 : -1)];
        U?.uuid && (o.value = U.uuid);
      }
    }
  };
  I.UI.onKey((p) => {
    const _ = p.key;
    p.ctrl || p.meta || p.alt || (_ === "q" ? I.UI.setSurfaceVisible("main", !1) : _ === "r" || _ === "`" ? l() : _ === "-" ? u(1 / 1.25) : _ === "=" ? u(1.25) : _ === " " || _ === "0" ? S() : _ >= "1" && _ <= "5" && _.length === 1 ? $(Number(_)) : _ === "9" ? i.value = {} : _ === "h" ? q("parent") : _ === "l" ? q("child") : _ === "j" ? q("next") : _ === "k" || _ === "p" ? q("prev") : _ === "n" ? q("next") : _ === "b" ? q("parent") : _ === "," || _ === "." ? o.value = null : _ === "ArrowLeft" || _ === "H" && p.shift ? (s.offsetX += 80, r.value += 1) : _ === "ArrowRight" || _ === "L" && p.shift ? (s.offsetX -= 80, r.value += 1) : _ === "ArrowUp" || _ === "K" && p.shift ? (s.offsetY += 80, r.value += 1) : (_ === "ArrowDown" || _ === "J" && p.shift) && (s.offsetY -= 80, r.value += 1));
  }), await I.UI.popup({ key: "main", title: "Markmap" }, () => {
    const p = t.value;
    if (!p)
      return w.column({ gap: 8, padding: 12 }, [
        w.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    h(p), r.value;
    const _ = Y.find((f) => f.key === n.value) ?? Y[0], v = i.value, x = /* @__PURE__ */ new Map(), A = (f) => {
      f.uuid && x.set(f.uuid, f.children.length);
      for (const P of f.children) A(P);
    };
    A(p);
    const R = (f) => ({
      ...f,
      children: f.uuid && v[f.uuid] ? [] : f.children.map(R)
    }), et = _e(R(p), 0, 0), { nodes: U, width: ft, height: de } = Ei(et);
    m = { width: Math.max(80, ft), height: Math.max(60, de) };
    const pe = /* @__PURE__ */ new Map(), Bt = /* @__PURE__ */ new Map();
    for (const f of U) {
      pe.set(f.node, f);
      for (const P of f.node.children)
        U.find((L) => L.node === P) && Bt.set(P, f);
    }
    let _t = 1 / 0;
    for (const f of U) _t = Math.min(_t, f.cy - f.node.height / 2);
    const V = -_t + 8, Z = 8, it = o.value, dt = /* @__PURE__ */ new Set();
    if (it) {
      const f = c.get(it);
      if (f) {
        const P = (j) => {
          j.uuid && dt.add(j.uuid);
          for (const L of j.children) P(L);
        };
        P(f.node);
      }
    }
    const ye = (f) => it ? ((j, L, M) => {
      const X = [1, 3, 5].map((N) => parseInt(j.slice(N, N + 2), 16)), pt = [1, 3, 5].map((N) => parseInt(L.slice(N, N + 2), 16));
      return "#" + X.map((N, st) => Math.round(N + (pt[st] - N) * M).toString(16).padStart(2, "0")).join("");
    })(f, _.bg, 0.75) : f, nt = [];
    for (const f of U) {
      const P = Jt[f.node.branch % Jt.length];
      f.cx + Z, f.cy + V;
      const j = Bt.get(f.node);
      if (j) {
        const M = j.cx + Z + j.node.width, X = j.cy + V, pt = f.cx + Z, N = f.cy + V, st = Pi(M, X, pt, N);
        if (st.length > 0) {
          const me = !it || (f.node.uuid ? dt.has(f.node.uuid) : !1) && (j.node.uuid ? dt.has(j.node.uuid) : !0);
          nt.push(
            w.path({
              key: `edge-${f.cx}-${f.cy}`,
              x: M,
              y: X,
              commands: st,
              stroke: me ? P : ye(P),
              strokeWidth: 1.5
            })
          );
        }
      }
      if (nt.push(
        w.positioned({
          key: `node-${f.node.uuid ?? `${f.cx}-${f.cy}`}`,
          x: f.cx + Z,
          y: f.cy + V - f.node.height / 2,
          child: w.button({
            label: f.node.title,
            variant: "ghost",
            onPress: () => {
              f.node.uuid && I.App.navigate({ kind: "block", uuid: f.node.uuid });
            }
          })
        })
      ), (f.node.uuid && x.get(f.node.uuid) || 0) > 0 && f.node.uuid) {
        const M = f.node.uuid, X = v[M] === !0;
        nt.push(
          w.positioned({
            key: `toggle-${M}`,
            x: f.cx + Z + f.node.width + 2,
            y: f.cy + V - 9,
            child: w.button({
              label: X ? "●" : "○",
              variant: "ghost",
              onPress: () => {
                i.value = { ...i.value, [M]: !X };
              }
            })
          })
        );
      }
    }
    const ge = Y.map(
      (f) => w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "●", color: f.bg, size: 14 })],
        onPress: () => {
          n.value = f.key, I.Settings.set("markmapTheme", f.key);
        }
      })
    ), be = w.row({ gap: 2, padding: 4, background: _.bg }, [
      ...ge,
      w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "🎲", color: _.fg, size: 14 })],
        onPress: () => {
          const f = Y[Math.floor(Math.random() * Y.length)];
          n.value = f.key, I.Settings.set("markmapTheme", f.key);
        }
      }),
      w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "−", color: _.fg, size: 14 })],
        onPress: () => u(1 / 1.25)
      }),
      w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "+", color: _.fg, size: 14 })],
        onPress: () => u(1.25)
      }),
      w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "⤢", color: _.fg, size: 14 })],
        onPress: () => S()
      })
    ]);
    return w.column({ background: _.bg }, [
      be,
      w.scroll(
        w.canvas({
          children: nt,
          background: _.bg,
          offsetX: s.offsetX,
          offsetY: s.offsetY,
          scale: s.scale,
          onViewport: (f) => {
            const P = f;
            P && typeof P.offsetX == "number" && (s.offsetX = P.offsetX, s.offsetY = P.offsetY ?? s.offsetY, s.scale = P.scale ?? s.scale);
          }
        })
      )
    ]);
  }), await l();
});
export {
  $i as run
};
