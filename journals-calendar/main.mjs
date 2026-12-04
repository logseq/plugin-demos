const ue = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class A extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Pe = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new A(e);
}
function _(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function l(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function s(a) {
    const u = _(a);
    return r += u, (u > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function o(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const b = Array.isArray(a), O = Object.getPrototypeOf(a);
    (b ? O !== Array.prototype : O !== Object.prototype && O !== null) && i("Invalid_request"), n.add(a);
    try {
      const j = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(j).some((D) => typeof D != "string") && i("Invalid_request"), b)
        return a.length > 4096 && i("Resource_limit"), Object.keys(j).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (D, U) => {
          const x = j[String(U)];
          return (!x || !("value" in x)) && i("Invalid_request"), o(x.value, u + 1);
        });
      const H = /* @__PURE__ */ Object.create(null);
      for (const D of Object.keys(j)) {
        const U = j[D];
        "value" in U || i("Invalid_request"), H[s(D)] = o(U.value, u + 1);
      }
      return H;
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
    return l(e), e.length || i("Invalid_request"), e;
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function fe(e) {
  if (e === void 0) return !1;
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Oe(e) {
  typeof e != "string" && i("Invalid_request"), l(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function I(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function G(e) {
  const t = l(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function N(e, t = !1) {
  const r = l(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    Y(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function Se(e) {
  const t = l(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Be(e) {
  const t = l(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const u of Object.keys(o))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const a = N(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: B(o.content),
      properties: a,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function ye(e) {
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), N("properties" in t ? t.properties : {});
}
function Y(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function B(e) {
  return typeof e != "string" && i("Invalid_request"), l(e);
}
function De(e, t, r = !1) {
  if (e === void 0) return;
  const n = l(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function Ue(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ue.length || t.some((r) => !ue.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), I({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let W = null, Z = null, X = !1, T = !1;
const $ = /* @__PURE__ */ new Set(), ee = [], J = [];
let te = 0;
function ne(e) {
  return $.add(e), Promise.prototype.then.call(
    e,
    () => $.delete(e),
    () => $.delete(e)
  ), e;
}
class Ce extends Promise {
  then(t, r) {
    return ne(super.then(t, r));
  }
}
function c(e) {
  if (!W) return Promise.reject(new A("Invalid_request"));
  const t = e(W).catch((r) => {
    throw typeof r == "string" && Pe.has(r) ? new A(r) : r;
  });
  return ne(t);
}
function Te(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new A("Unsupported")) : X ? e === void 0 ? Promise.resolve() : Promise.reject(new A("Unsupported")) : new Ce(
    (t, r) => ee.push({ callback: e, resolve: t, reject: r })
  );
}
function M(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(l(n));
  }).join(" ");
  te += _(r), (te > 8192 || J.length >= 32) && i("Resource_limit"), J.push({ level: e, text: r });
}
function de(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = l({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
const ke = /* @__PURE__ */ new Map(), ge = /* @__PURE__ */ new Map();
function $e(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => F(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function xe(e, t, r) {
  r.set(e, t);
  let n = ge.get(e);
  return n || (n = $e((s) => {
    const o = ke.get(e);
    if (o) return o(s);
  }), ge.set(e, n)), n;
}
function ie(e) {
  for (const [t, r] of e) ke.set(t, r);
}
async function R(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && oe.has(e))
    return R(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await xe(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return _(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await R(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e))
      _(a) > 128 && i("Resource_limit"), o[a] = await R(
        e[a],
        t + 1,
        [...r, a],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const re = /* @__PURE__ */ new Map();
let K = !1;
function ze() {
  if (K || re.size === 0) return;
  K = !0;
  const e = Promise.resolve().then(async () => {
    K = !1;
    for (const [t, r] of re)
      try {
        const n = /* @__PURE__ */ new Map(), s = await R(await r(), 0, [t], n);
        await c((o) => o.setUiTree(t, s)), ie(n);
      } catch (n) {
        if (n instanceof A && n.code === "Invalid_request")
          return;
        M("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  ne(e);
}
const oe = /* @__PURE__ */ new WeakSet();
function Me(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, ze());
    }
  };
  return oe.add(r), r;
}
function Re(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), _(e) > 64 && i("Resource_limit"), e;
}
function w(e, t, r) {
  for (const n of Object.keys(e))
    t.includes(n) || i("Invalid_request");
  typeof r != "string" && i("Invalid_request");
}
function p(e, t) {
  return Object.freeze({ type: e, ...t });
}
const h = I({
  text(e) {
    return typeof e == "string" ? p("text", { content: e }) : (w(e, ["content", "size", "weight", "color", "mono", "align"], "text"), p("text", e));
  },
  button(e) {
    return w(e, ["label", "onPress", "variant", "icon", "children"], "button"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && i("Invalid_request"), p("button", e);
  },
  input(e) {
    return w(e, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof e.onChange != "function" && i("Invalid_request"), p("text-input", e);
  },
  checkbox(e) {
    return w(e, ["checked", "label", "onToggle"], "checkbox"), typeof e.onToggle != "function" && i("Invalid_request"), p("checkbox", e);
  },
  link(e) {
    return w(e, ["label", "url"], "link"), p("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? p("column", { children: e }) : (w(e, ["gap", "padding", "cross", "children"], "column"), p("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? p("row", { children: e }) : (w(e, ["gap", "padding", "cross", "children"], "row"), p("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return p("grid", { columns: 1, children: e });
    w(e, ["columns", "gap", "padding", "children"], "grid");
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && oe.has(r)) && i("Invalid_request"), p("grid", { ...e, children: t ?? e.children });
  },
  scroll(e) {
    return p("scroll", { child: e });
  },
  divider() {
    return p("divider", {});
  },
  spacer(e) {
    return p("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return p("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? p("canvas", { children: e }) : (w(e, ["children", "onViewport"], "canvas"), e.onViewport !== void 0 && typeof e.onViewport != "function" && i("Invalid_request"), p("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return w(e, ["key", "x", "y", "child"], "positioned"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return w(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...e });
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return w(e, ["uuid", "editable"], "block"), p("block", e);
  }
});
function pe(e, t, r) {
  if (!T) return Promise.reject(new A("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = l(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.binding == "string" && (s.binding = n.binding), c(
    (o) => o.registerChrome(
      l(s),
      (a) => F(a, async () => (await r(), []))
    )
  );
}
function he(e) {
  const t = l(e);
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
const be = {
  settings: [],
  theme: [],
  graph: []
}, ve = { settings: !1, theme: !1, graph: !1 };
function Q(e, t) {
  return typeof t != "function" && i("Invalid_request"), be[e].push(t), ve[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => F(n, async () => {
        const o = l(s);
        for (const a of be[e]) await a(o);
        return [];
      })
    )
  ).then(() => {
    ve[e] = !0;
  });
}
async function me(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = l(t);
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length) && i("Invalid_request"), (_(n.key) > 64 || _(n.title) > 128) && i("Resource_limit");
  const s = n.key, o = { key: s, title: n.title, kind: e };
  await c((b) => b.registerSurface(o)), re.set(s, r);
  const a = /* @__PURE__ */ new Map(), u = await R(await r(), 0, [s], a);
  await c((b) => b.setUiTree(s, u)), ie(a);
}
const y = I({
  ready: Te,
  get baseInfo() {
    return Z || i("Invalid_request"), Z;
  },
  Editor: I({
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
      const n = f(e), s = Be(t), o = Se(r);
      return c((a) => a.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), s = B(t), o = ye(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), s = B(t), o = ye(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = N(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = N(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), s = B(t), o = l(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: a = {}, ...u } = o, b = N(a), O = G(u);
      return c(
        (j) => j.createBlockWithProperties(n, s, O, b)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = Oe(t);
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
      const n = f(e), s = f(t), o = l(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || o.before && o.children) && i("Invalid_request"), c((a) => a.moveBlock(n, s, o));
    },
    createPage(e, t, r = {}) {
      const n = B(e), s = l(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = l(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, a] of Object.entries(s))
        o === "customUUID" ? (typeof a != "string" && i("Invalid_request"), G({ customUUID: a })) : o === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return c((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = f(e), n = B(t);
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
      const r = fe(t), n = f(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      fe(t) && i("Unsupported");
      const r = f(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), s = B(t), o = G(r);
      return c((a) => a.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), s = B(t), o = l(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const u of Object.keys(o))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const a = "properties" in o ? o.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [u, b] of Object.entries(a))
        Y(u), b !== null && !["string", "number", "boolean"].includes(typeof b) && i("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = f(e), o = Y(t), a = l(r);
      return a === null && i("Invalid_request"), typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), De(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(s, o, a));
    },
    removeBlockProperty(e, t) {
      const r = f(e), n = Y(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = f(e);
      return c((r) => r.getPageLinkedReferences(t));
    }
  }),
  DB: I({
    q: de,
    datascriptQuery: de
  }),
  state: Me,
  ui: h,
  useSettingsSchema(e) {
    if (!T) return Promise.reject(new A("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = l(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: I({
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
      const r = l(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  UI: I({
    registerPanel(e) {
      if (!T) return Promise.reject(new A("Unsupported"));
      const t = l(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (_(t.key) > 64 || _(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return c((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = Re(e), n = /* @__PURE__ */ new Map(), s = await R(t, 0, [r], n);
      await c((o) => o.setUiTree(r, s)), ie(n);
    },
    async panel(e, t) {
      return me("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return me("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
    }
  }),
  App: I({
    navigate(e) {
      return c((t) => t.navigate(he(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(he(e)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(e, t) {
      return pe("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return pe("shortcut", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return Q("settings", e);
    },
    onThemeModeChanged(e) {
      return Q("theme", e);
    },
    onGraphChanged(e) {
      return Q("graph", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const e = l(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: I({
    registerEditorCommand(e, t) {
      if (!T) return Promise.reject(new A("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = l(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (_(r.key) > 64 || _(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (o) => F(o, async () => {
            const a = await t();
            return l(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: y });
Object.defineProperty(globalThis, "console", {
  value: I({
    log: (...e) => M("info", e),
    info: (...e) => M("info", e),
    warn: (...e) => M("warn", e),
    error: (...e) => M("error", e),
    debug: (...e) => M("debug", e)
  })
});
async function F(e, t) {
  W && i("Invalid_request"), W = e;
  try {
    const r = await t();
    for (; $.size; ) await Promise.all([...$]);
    return r;
  } finally {
    try {
      for (; J.length; ) {
        const r = J.shift();
        await c((n) => n.log(r.level, r.text));
      }
      te = 0;
    } finally {
      W = null;
    }
  }
}
async function Fe(e) {
  if (T && i("Invalid_request"), X) return [];
  T = !0;
  try {
    return await F(e, async () => {
      Z = Ue(await c((r) => r.getPluginInfo())), X = !0;
      const t = [];
      for (const r of ee.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(Z);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      for (await Promise.all(t); $.size; ) await Promise.all([...$]);
      return [];
    });
  } catch (t) {
    for (const r of ee.splice(0))
      r.reject(t);
    throw t;
  } finally {
    T = !1;
  }
}
const Ee = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
function Ne(e) {
  const t = new Date(e.getFullYear(), 0, 1);
  return Math.floor((e.getTime() - t.getTime()) / 864e5 / 7) + 1;
}
function We(e) {
  const t = new Date(Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())), r = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - r);
  const n = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - n.getTime()) / 864e5 + 1) / 7);
}
y.ready(async () => {
  await y.useSettingsSchema([
    {
      key: "firstDayOfWeek",
      type: "enum",
      title: "The first day of week",
      description: "Day number for the first day of the week (1 = Sunday, 7 = Saturday)",
      default: "1",
      choices: ["1", "2", "3", "4", "5", "6", "7"]
    },
    {
      key: "showWeekNumbers",
      type: "boolean",
      title: "",
      description: "Show week numbers in calendar",
      default: !1
    },
    {
      key: "showIsoWeeknumbers",
      type: "boolean",
      title: "",
      description: "Show week number in ISO format",
      default: !1
    },
    {
      key: "hotkeyPrevDay",
      type: "string",
      title: "Hotkey to go to previous day journal",
      description: "Navigate to the previous journal day (e.g. mod+shift+left); reload needed",
      default: "mod+shift+left"
    },
    {
      key: "hotkeyNextDay",
      type: "string",
      title: "Hotkey to go to next day journal",
      description: "Navigate to the next journal day (e.g. mod+shift+right); reload needed",
      default: "mod+shift+right"
    },
    {
      key: "keepOpenOnSelect",
      type: "boolean",
      title: "",
      description: "Keep the calendar open after selecting a date",
      default: !1
    },
    {
      key: "showTodayBtn",
      type: "boolean",
      title: "Show today button",
      description: "Toolbar button jumping to today’s journal",
      default: !0
    }
  ]);
  const e = /* @__PURE__ */ new Date(), t = y.state(e.getFullYear()), r = y.state(e.getMonth() + 1), n = y.state({}), s = y.state(!1), o = y.state({}), a = y.state(!1);
  async function u() {
    o.value = await y.Settings.all();
  }
  async function b() {
    s.value = !0;
    const g = t.value * 100 + r.value;
    try {
      const d = await y.DB.q(
        `[:find ?d :where [?p :block/journal-day ?d] [(>= ?d ${g}01)] [(<= ?d ${g}31)]]`
      ), k = {};
      if (Array.isArray(d))
        for (const S of d) {
          const m = Array.isArray(S) ? S[0] : S;
          typeof m == "number" && (k[String(m)] = !0);
        }
      n.value = k;
    } catch {
      n.value = {};
    }
    s.value = !1;
  }
  function O(g) {
    let d = r.value + g, k = t.value;
    d < 1 ? (d = 12, k -= 1) : d > 12 && (d = 1, k += 1), r.value = d, t.value = k, b();
  }
  function j(g) {
    const d = r.value < 10 ? `0${r.value}` : `${r.value}`, k = g < 10 ? `0${g}` : `${g}`;
    y.App.navigate({
      kind: "journal",
      date: `${t.value}-${d}-${k}`
    }), o.value.keepOpenOnSelect !== !0 && y.UI.setPopupVisible("main", !1);
  }
  const H = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ], D = "#ff7f2a";
  await y.UI.popup({ key: "main", title: "Calendar" }, () => {
    const g = (parseInt(String(o.value.firstDayOfWeek ?? "1"), 10) - 1) % 7, d = o.value.showWeekNumbers === !0 || o.value.showIsoWeeknumbers === !0, k = o.value.showIsoWeeknumbers === !0, S = [];
    for (let v = 0; v < 7; v++) S.push(Ee[(g + v) % 7]);
    const m = new Date(t.value, r.value, 0).getDate(), V = (new Date(t.value, r.value - 1, 1).getDay() - g + 7) % 7, C = /* @__PURE__ */ new Date(), E = C.getFullYear() === t.value && C.getMonth() + 1 === r.value, we = d ? 8 : 7, z = [];
    d && z.push(h.text({ content: "", size: 10 }));
    for (const v of S)
      z.push(h.text({ content: v[0], size: 10, color: "#9ca3af", align: "center" }));
    const L = [];
    let q = [];
    for (let v = 0; v < V; v++) q.push(0);
    for (let v = 1; v <= m; v++)
      q.push(v), q.length === 7 && (L.push(q), q = []);
    if (q.length > 0) {
      for (; q.length < 7; ) q.push(0);
      L.push(q);
    }
    for (const v of L) {
      const _e = v.find((P) => P > 0) ?? 1, le = new Date(t.value, r.value - 1, Math.max(_e, 1));
      d && z.push(
        h.text({ content: String(k ? We(le) : Ne(le)), size: 10, color: "#9ca3af", align: "center" })
      );
      for (const P of v) {
        if (P === 0) {
          z.push(h.spacer(28));
          continue;
        }
        const Ie = `${t.value}${r.value < 10 ? "0" : ""}${r.value}${P < 10 ? "0" : ""}${P}`, Ae = n.value[Ie] === !0, je = E && C.getDate() === P, qe = P;
        z.push(
          h.button({
            label: `day ${P}`,
            variant: je ? "primary" : "ghost",
            onPress: () => j(qe),
            children: [
              h.column({ cross: "center", gap: 0 }, [
                h.text({ content: String(P), size: 13, align: "center" }),
                Ae ? h.text({ content: "•", size: 12, color: D, align: "center" }) : h.text({ content: "", size: 12 })
              ])
            ]
          })
        );
      }
    }
    return h.column({ gap: 4, padding: 4 }, [
      h.row({ cross: "center", gap: 4 }, [
        h.button({
          label: "previous month",
          icon: "chevron-left",
          variant: "ghost",
          onPress: () => O(-1)
        }),
        h.spacer({ fraction: 1 }),
        h.text({ content: `${H[r.value - 1]} ${t.value}`, weight: 600, align: "center" }),
        h.spacer({ fraction: 1 }),
        h.button({
          label: "next month",
          icon: "chevron-right",
          variant: "ghost",
          onPress: () => O(1)
        })
      ]),
      h.grid({ columns: we, gap: 2 }, z)
    ]);
  }), await u(), await b(), await y.App.onGraphChanged(() => {
    b();
  }), await y.App.onSettingsChanged(() => {
    u();
  }), await y.App.onThemeModeChanged((g) => {
    a.value = g.mode === "dark";
  });
  try {
    const g = await y.App.getHostInfo();
    a.value = g.themeMode === "dark";
  } catch {
  }
  await y.App.registerToolbarItem(
    { key: "open-calendar", label: "Open calendar", icon: "calendar" },
    () => {
      const g = /* @__PURE__ */ new Date();
      t.value = g.getFullYear(), r.value = g.getMonth() + 1, b();
    }
  );
  async function U(g) {
    let d = /* @__PURE__ */ new Date();
    try {
      const C = await y.Editor.getCurrentPage();
      if (C && typeof C.journalDay == "number") {
        const E = String(C.journalDay);
        d = new Date(
          parseInt(E.slice(0, 4), 10),
          parseInt(E.slice(4, 6), 10) - 1,
          parseInt(E.slice(6, 8), 10)
        );
      }
    } catch {
    }
    const k = d.getMonth() + 1 < 10 ? `0${d.getMonth() + 1}` : `${d.getMonth() + 1}`, S = d.getDate() < 10 ? `0${d.getDate()}` : `${d.getDate()}`, m = /* @__PURE__ */ new Date(`${d.getFullYear()}-${k}-${S}T00:00:00`);
    m.setDate(m.getDate() + g);
    const ce = m.getMonth() + 1 < 10 ? `0${m.getMonth() + 1}` : `${m.getMonth() + 1}`, V = m.getDate() < 10 ? `0${m.getDate()}` : `${m.getDate()}`;
    y.App.navigate({ kind: "journal", date: `${m.getFullYear()}-${ce}-${V}` });
  }
  const x = await y.Settings.all(), se = String(x.hotkeyPrevDay ?? "mod+shift+left"), ae = String(x.hotkeyNextDay ?? "mod+shift+right");
  se && await y.App.registerShortcut(
    { key: "prev-journal", label: "Go to previous day journal", binding: se },
    () => {
      U(-1);
    }
  ), ae && await y.App.registerShortcut(
    { key: "next-journal", label: "Go to next day journal", binding: ae },
    () => {
      U(1);
    }
  ), await y.Commands.registerEditorCommand(
    { key: "calendar-refresh", label: "Calendar: refresh" },
    () => (b(), [])
  );
});
export {
  Fe as run
};
