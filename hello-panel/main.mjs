const L = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class k extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const ie = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new k(e);
}
function g(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function u(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function s(a) {
    const l = g(a);
    return r += l, (l > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function o(a, l) {
    if ((++t > 4096 || l > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const p = Array.isArray(a), A = Object.getPrototypeOf(a);
    (p ? A !== Array.prototype : A !== Object.prototype && A !== null) && i("Invalid_request"), n.add(a);
    try {
      const _ = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(_).some((P) => typeof P != "string") && i("Invalid_request"), p)
        return a.length > 4096 && i("Resource_limit"), Object.keys(_).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (P, S) => {
          const x = _[String(S)];
          return (!x || !("value" in x)) && i("Invalid_request"), o(x.value, l + 1);
        });
      const F = /* @__PURE__ */ Object.create(null);
      for (const P of Object.keys(_)) {
        const S = _[P];
        "value" in S || i("Invalid_request"), F[s(P)] = o(S.value, l + 1);
      }
      return F;
    } finally {
      n.delete(a);
    }
  }
  return o(e, 0);
}
function f(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return u(e), e.length || i("Invalid_request"), e;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function Q(e) {
  if (e === void 0) return !1;
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function oe(e) {
  typeof e != "string" && i("Invalid_request"), u(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function m(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function T(e) {
  const t = u(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function B(e, t = !1) {
  const r = u(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    C(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function se(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function ae(e) {
  const t = u(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const l of Object.keys(o))
      (l === "uuid" || l === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(l) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = B(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: v(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function G(e) {
  const t = u(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), B("properties" in t ? t.properties : {});
}
function C(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), g(e) > 64 && i("Resource_limit"), e;
}
function v(e) {
  return typeof e != "string" && i("Invalid_request"), u(e);
}
function ce(e, t, r = !1) {
  if (e === void 0) return;
  const n = u(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function le(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > L.length || t.some((r) => !L.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), m({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let O = null, z = null, H = !1, I = !1;
const q = /* @__PURE__ */ new Set(), D = [], R = [];
let N = 0;
function M(e) {
  return q.add(e), Promise.prototype.then.call(
    e,
    () => q.delete(e),
    () => q.delete(e)
  ), e;
}
class ue extends Promise {
  then(t, r) {
    return M(super.then(t, r));
  }
}
function c(e) {
  if (!O) return Promise.reject(new k("Invalid_request"));
  const t = e(O).catch((r) => {
    throw typeof r == "string" && ie.has(r) ? new k(r) : r;
  });
  return M(t);
}
function fe(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new k("Unsupported")) : H ? e === void 0 ? Promise.resolve() : Promise.reject(new k("Unsupported")) : new ue(
    (t, r) => D.push({ callback: e, resolve: t, reject: r })
  );
}
function w(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(u(n));
  }).join(" ");
  N += g(r), (N > 8192 || R.length >= 32) && i("Resource_limit"), R.push({ level: e, text: r });
}
function K(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = u({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
const ne = /* @__PURE__ */ new Map(), J = /* @__PURE__ */ new Map();
function ye(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => U(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function de(e, t, r) {
  r.set(e, t);
  let n = J.get(e);
  return n || (n = ye((s) => {
    const o = ne.get(e);
    if (o) return o(s);
  }), J.set(e, n)), n;
}
function V(e) {
  for (const [t, r] of e) ne.set(t, r);
}
async function j(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && W.has(e))
    return j(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await de(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return g(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await j(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      g(a) > 128 && i("Resource_limit"), o[a] = await j(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const Z = /* @__PURE__ */ new Map();
let E = !1;
function ge() {
  if (E || Z.size === 0) return;
  E = !0;
  const e = Promise.resolve().then(async () => {
    E = !1;
    for (const [t, r] of Z)
      try {
        const n = /* @__PURE__ */ new Map(), s = await j(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), V(n);
      } catch (n) {
        if (n instanceof k && n.code === "Invalid_request")
          return;
        w("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  M(e);
}
const W = /* @__PURE__ */ new WeakSet();
function pe(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, ge());
    }
  };
  return W.add(r), r;
}
function be(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), g(e) > 64 && i("Resource_limit"), e;
}
function d(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const b = m({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (d(e, ["content", "size", "weight", "color", "mono", "align"], "text"), y("text", e));
  },
  button(e) {
    return d(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), y("button", e);
  },
  input(e) {
    return d(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return d(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return d(e, ["label", "url"], "link"), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (d(e, ["gap", "padding", "cross", "children"], "column"), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (d(e, ["gap", "padding", "cross", "children"], "row"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    d(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && W.has(r)) && i("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  scroll(e) {
    return y("scroll", { child: e });
  },
  divider() {
    return y("divider", {});
  },
  spacer(e) {
    return y("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return y("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? y("canvas", { children: e }) : (d(e, ["children", "onViewport"], "canvas"), e.onViewport !== void 0 && typeof e.onViewport != "function" && i("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return d(e, ["key", "x", "y", "child"], "positioned"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return d(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...e });
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return d(e, ["uuid", "editable"], "block"), y("block", e);
  }
});
function X(e, t, r) {
  if (!I) return Promise.reject(new k("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = u(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.binding == "string" && (s.binding = n.binding), c(
    (o) => o.registerChrome(
      u(s),
      (a) => U(a, async () => (await r(), []))
    )
  );
}
function Y(e) {
  const t = u(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const s = t.title, o = t.uuid;
    if (typeof s == "string" && s.length > 0 && n.length === 2)
      return { kind: r, title: s };
    if (typeof o == "string" && n.length === 2) return { kind: r, uuid: o };
    i("Invalid_request");
  }
  if (r === "block") {
    const s = t.uuid;
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    i("Invalid_request");
  }
  if (r === "journal") {
    const s = t.date;
    if (typeof s == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(s))
      return { kind: r, date: s };
    i("Invalid_request");
  }
  i("Invalid_request");
}
const ee = {
  settings: [],
  theme: [],
  graph: []
}, te = { settings: !1, theme: !1, graph: !1 };
function $(e, t) {
  return typeof t != "function" && i("Invalid_request"), ee[e].push(t), te[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => U(n, async () => {
        const o = u(s);
        for (const a of ee[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    te[e] = !0;
  });
}
async function re(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = u(t);
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length) && i("Invalid_request"), (g(n.key) > 64 || g(n.title) > 128) && i("Resource_limit");
  const s = n.key, o = { key: s, title: n.title, kind: e };
  await c((p) => p.registerSurface(o)), Z.set(s, r);
  const a = /* @__PURE__ */ new Map(), l = await j(await r(), 0, [s], a);
  await c((p) => p.setUiTree(s, l)), V(a);
}
const h = m({
  ready: fe,
  get baseInfo() {
    return z || i("Invalid_request"), z;
  },
  Editor: m({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = f(e), s = ae(t), o = se(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), s = v(t), o = G(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), s = v(t), o = G(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = B(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = B(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), s = v(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...l } = o, p = B(a), A = T(l);
      return c(
        (_) => _.createBlockWithProperties(n, s, A, p)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = oe(t);
      return c((s) => s.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = f(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = f(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = f(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = f(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = f(e), s = f(t), o = u(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([a, l]) => !["before", "children"].includes(a) || typeof l != "boolean"
      ) || o.before && o.children) && i("Invalid_request"), c((a) => a.moveBlock(n, s, o));
    },
    createPage(e, t, r = {}) {
      const n = v(e), s = u(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = u(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), T({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = f(e), n = v(t);
      return n.trim() || i("Invalid_request"), c((s) => s.renamePage(r, n));
    },
    deletePage(e) {
      const t = f(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = f(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = f(e);
      return c((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await c((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await c((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => c((e) => e.getCurrentBlock()),
    getCurrentPage: () => c((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = Q(t), n = f(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      Q(t) && i("Unsupported");
      const r = f(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), s = v(t), o = T(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), s = v(t), o = u(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const l of Object.keys(o))
        l === "schema" && i("Unsupported"), l !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [l, p] of Object.entries(a))
        C(l), p !== null && !["string", "number", "boolean"].includes(typeof p) && i("Unsupported");
      return c(
        (l) => l.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = f(e), o = C(t), a = u(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), ce(n, ["reset", "entityId"], !0), c((l) => l.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = f(e), n = C(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = f(e);
      return c((r) => r.getPageLinkedReferences(t));
    }
  }),
  DB: m({
    q: K,
    datascriptQuery: K
  }),
  state: pe,
  ui: b,
  useSettingsSchema(e) {
    if (!I) return Promise.reject(new k("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = u(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: m({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const r = u(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  UI: m({
    registerPanel(e) {
      if (!I) return Promise.reject(new k("Unsupported"));
      const t = u(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (g(t.key) > 64 || g(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = be(e), n = /* @__PURE__ */ new Map(), s = await j(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), V(n);
    },
    async panel(e, t) {
      return re("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return re("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
    }
  }),
  App: m({
    navigate(e) {
      return c((t) => t.navigate(Y(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Y(e)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(e, t) {
      return X("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return X("shortcut", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return $("settings", e);
    },
    onThemeModeChanged(e) {
      return $("theme", e);
    },
    onGraphChanged(e) {
      return $("graph", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const e = u(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: m({
    registerEditorCommand(e, t) {
      if (!I) return Promise.reject(new k("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = u(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (g(r.key) > 64 || g(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (o) => U(o, async () => {
            const a = await t();
            return u(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: h });
Object.defineProperty(globalThis, "console", {
  value: m({
    log: (...e) => w("info", e),
    info: (...e) => w("info", e),
    warn: (...e) => w("warn", e),
    error: (...e) => w("error", e),
    debug: (...e) => w("debug", e)
  })
});
async function U(e, t) {
  O && i("Invalid_request"), O = e;
  try {
    const r = await t();
    for (; q.size; ) await Promise.all([...q]);
    return r;
  } finally {
    try {
      for (; R.length; ) {
        const r = R.shift();
        await c((n) => n.log(r.level, r.text));
      }
      N = 0;
    } finally {
      O = null;
    }
  }
}
async function he(e) {
  if (I && i("Invalid_request"), H) return [];
  I = !0;
  try {
    return await U(e, async () => {
      z = le(await c((r) => r.getPluginInfo())), H = !0;
      const t = [];
      for (const r of D.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(z);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      for (await Promise.all(t); q.size; ) await Promise.all([...q]);
      return [];
    });
  } catch (t) {
    for (const r of D.splice(0))
      r.reject(t);
    throw t;
  } finally {
    I = !1;
  }
}
h.ready(async () => {
  await h.useSettingsSchema([
    { key: "showCount", type: "boolean", title: "Show press count", default: !0 },
    { key: "greeting", type: "string", title: "Greeting", default: "Hello" }
  ]);
  const e = h.state(0), t = h.state(""), r = h.state("");
  await h.UI.panel({ key: "main", title: "Hello panel" }, async () => {
    const n = await h.Settings.all(), s = await h.Editor.getCurrentPage(), o = s && "title" in s ? String(s.title ?? "") : "no page", a = [
      b.text({ content: `${String(n.greeting)} from portable plugins`, weight: 600 }),
      b.text({ content: `Current page: ${o}`, size: 12 })
    ];
    return a.push(
      b.text({
        content: n.showCount === !0 ? `Pressed ${e.value} times` : "",
        size: 12
      })
    ), a.push(
      b.row({ gap: 8 }, [
        b.button({
          label: "Press me",
          variant: "primary",
          onPress: () => {
            e.value += 1;
          }
        })
      ])
    ), a.push(
      b.input({
        value: t,
        placeholder: "Type your name",
        onChange: (l) => {
          t.value = String(l.value ?? "");
        }
      })
    ), a.push(
      b.text({ content: t.value ? `Nice to meet you, ${t.value}` : "", size: 12 })
    ), a.push(
      b.button({
        label: "Embed current block below",
        onPress: async () => {
          const l = await h.Editor.getCurrentBlock();
          l && "uuid" in l && (r.value = String(l.uuid));
        }
      })
    ), r.value && a.push(b.block({ uuid: r.value })), b.column({ gap: 8, padding: 4 }, a);
  }), await h.Commands.registerEditorCommand(
    { key: "hello-panel-reset", label: "Hello panel: reset counter" },
    () => (e.value = 0, [])
  );
});
export {
  he as run
};
