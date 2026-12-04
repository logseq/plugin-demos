const W = async () => {
  const e = await logseq.Settings.all(), t = typeof e.width == "number" ? e.width : 2, n = e.customColor === !0 && typeof e.color == "string" ? e.color : void 0;
  await logseq.Editor.setBulletThreading({ enabled: !0, width: t, color: n });
};
logseq.ready(async () => {
  await logseq.useSettingsSchema([
    {
      key: "width",
      type: "number",
      title: "Threading line width",
      description: "Width of the bullet threading lines in px",
      default: 2
    },
    {
      key: "customColor",
      type: "boolean",
      title: "Custom active color",
      description: "Override the active thread color",
      default: !1
    },
    {
      key: "color",
      type: "string",
      title: "Active thread color",
      description: "Color of the thread leading to the focused block",
      default: "#3b82f6"
    }
  ]), await W(), logseq.App.onSettingsChanged(() => {
    W();
  });
});
const F = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class h extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const ne = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new h(e);
}
function g(e) {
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
  function s(c) {
    const u = g(c);
    return r += u, (u > 32768 || r > 65536) && i("Resource_limit"), c;
  }
  function o(c, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && i("Resource_limit"), c === null) return null;
    if (typeof c == "boolean") return c;
    if (typeof c == "string") return s(c);
    if (typeof c == "number")
      return Number.isFinite(c) || i("Invalid_request"), c;
    (typeof c != "object" || n.has(c)) && i("Invalid_request");
    const p = Array.isArray(c), w = Object.getPrototypeOf(c);
    (p ? w !== Array.prototype : w !== Object.prototype && w !== null) && i("Invalid_request"), n.add(c);
    try {
      const m = Object.getOwnPropertyDescriptors(c);
      if (Reflect.ownKeys(m).some((A) => typeof A != "string") && i("Invalid_request"), p)
        return c.length > 4096 && i("Resource_limit"), Object.keys(m).length !== c.length + 1 && i("Invalid_request"), Array.from({ length: c.length }, (A, O) => {
          const R = m[String(O)];
          return (!R || !("value" in R)) && i("Invalid_request"), o(R.value, u + 1);
        });
      const V = /* @__PURE__ */ Object.create(null);
      for (const A of Object.keys(m)) {
        const O = m[A];
        "value" in O || i("Invalid_request"), V[s(A)] = o(O.value, u + 1);
      }
      return V;
    } finally {
      n.delete(c);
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
function L(e) {
  if (e === void 0) return !1;
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function ie(e) {
  typeof e != "string" && i("Invalid_request"), l(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function b(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function z(e) {
  const t = l(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema", "autoOrderedList"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function j(e, t = !1) {
  const r = l(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [s, o] of n)
    U(s), o === null ? t || i("Invalid_request") : typeof o != "string" && typeof o != "number" && typeof o != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function oe(e) {
  const t = l(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function se(e) {
  const t = l(e);
  let r = 0, n = 0;
  const s = (o) => {
    ++r > 32 && i("Resource_limit"), (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
    for (const u of Object.keys(o))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof o.content != "string" && i("Invalid_request");
    const c = j(
      "properties" in o ? o.properties : {}
    );
    return n += Object.keys(c).length, n > 32 && i("Resource_limit"), "children" in o && !Array.isArray(o.children) && i("Invalid_request"), {
      content: k(o.content),
      properties: c,
      children: Array.isArray(o.children) ? o.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function Q(e) {
  const t = l(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), j("properties" in t ? t.properties : {});
}
function U(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), g(e) > 64 && i("Resource_limit"), e;
}
function k(e) {
  return typeof e != "string" && i("Invalid_request"), l(e);
}
function ce(e, t, r = !1) {
  if (e === void 0) return;
  const n = l(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [s, o] of Object.entries(n))
    t.includes(s) || i("Invalid_request"), r && typeof o != "boolean" && i("Invalid_request"), (!r || o !== !1) && i("Unsupported");
}
function ae(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > F.length || t.some((r) => !F.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request"), b({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let P = null, S = null, E = !1, v = !1;
const _ = /* @__PURE__ */ new Set(), $ = [], C = [];
let D = 0;
function N(e) {
  return _.add(e), Promise.prototype.then.call(
    e,
    () => _.delete(e),
    () => _.delete(e)
  ), e;
}
class le extends Promise {
  then(t, r) {
    return N(super.then(t, r));
  }
}
function a(e) {
  if (!P) return Promise.reject(new h("Invalid_request"));
  const t = e(P).catch((r) => {
    throw typeof r == "string" && ne.has(r) ? new h(r) : r;
  });
  return N(t);
}
function ue(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new h("Unsupported")) : E ? e === void 0 ? Promise.resolve() : Promise.reject(new h("Unsupported")) : new le(
    (t, r) => $.push({ callback: e, resolve: t, reject: r })
  );
}
function I(e, t) {
  const r = t.map((n) => {
    if (n instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(n, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && i("Invalid_request"), s.value) : "Error";
    }
    return typeof n == "string" ? n : JSON.stringify(l(n));
  }).join(" ");
  D += g(r), (D > 8192 || C.length >= 32) && i("Resource_limit"), C.push({ level: e, text: r });
}
function K(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = l({ query: e, inputs: t });
  return a(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
const re = /* @__PURE__ */ new Map(), G = /* @__PURE__ */ new Map();
function fe(e) {
  return a(
    (t) => t.allocateCallback(
      (r, n) => B(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function ye(e, t, r) {
  r.set(e, t);
  let n = G.get(e);
  return n || (n = fe((s) => {
    const o = re.get(e);
    if (o) return o(s);
  }), G.set(e, n)), n;
}
function Z(e) {
  for (const [t, r] of e) re.set(t, r);
}
async function q(e, t, r, n) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && M.has(e))
    return q(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await ye(r.join("/"), e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return g(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(await q(e[o], t + 1, [...r, String(o)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const o = /* @__PURE__ */ Object.create(null);
    for (const c of Object.keys(e))
      g(c) > 128 && i("Resource_limit"), o[c] = await q(
        e[c],
        t + 1,
        [...r, c],
        n
      );
    return o;
  }
  i("Invalid_request");
}
const H = /* @__PURE__ */ new Map();
let T = !1;
function de() {
  if (T || H.size === 0) return;
  T = !0;
  const e = Promise.resolve().then(async () => {
    T = !1;
    for (const [t, r] of H)
      try {
        const n = /* @__PURE__ */ new Map(), s = await q(await r(), 0, [t], n);
        await a((o) => o.setUiTree(t, s)), Z(n);
      } catch (n) {
        if (n instanceof h && n.code === "Invalid_request")
          return;
        I("error", [
          n instanceof Error ? n : String(n)
        ]);
      }
  });
  N(e);
}
const M = /* @__PURE__ */ new WeakSet();
function ge(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, de());
    }
  };
  return M.add(r), r;
}
function pe(e) {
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
const be = b({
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
    return typeof r != "number" && !(r !== null && typeof r == "object" && M.has(r)) && i("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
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
function J(e, t, r) {
  if (!v) return Promise.reject(new h("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = l(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.binding == "string" && (s.binding = n.binding), a(
    (o) => o.registerChrome(
      l(s),
      (c) => B(c, async () => (await r(), []))
    )
  );
}
function X(e) {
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
const Y = {
  settings: [],
  theme: [],
  graph: []
}, ee = { settings: !1, theme: !1, graph: !1 };
function x(e, t) {
  return typeof t != "function" && i("Invalid_request"), Y[e].push(t), ee[e] ? Promise.resolve() : a(
    (r) => r.subscribeEvent(
      e,
      (n, s) => B(n, async () => {
        const o = l(s);
        for (const c of Y[e]) await c(o);
        return [];
      })
    )
  ).then(() => {
    ee[e] = !0;
  });
}
async function te(e, t, r) {
  typeof r != "function" && i("Invalid_request");
  const n = l(t);
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length) && i("Invalid_request"), (g(n.key) > 64 || g(n.title) > 128) && i("Resource_limit");
  const s = n.key, o = { key: s, title: n.title, kind: e };
  await a((p) => p.registerSurface(o)), H.set(s, r);
  const c = /* @__PURE__ */ new Map(), u = await q(await r(), 0, [s], c);
  await a((p) => p.setUiTree(s, u)), Z(c);
}
const he = b({
  ready: ue,
  get baseInfo() {
    return S || i("Invalid_request"), S;
  },
  Editor: b({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await a((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = f(e), s = se(t), o = oe(r);
      return a((c) => c.insertBatchBlock(n, s, o));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), s = k(t), o = Q(r);
      return a(
        (c) => c.insertPageBlock(n, s, "prepend", o)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), s = k(t), o = Q(r);
      return a(
        (c) => c.insertPageBlock(n, s, "append", o)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = j(t, !0);
      return a((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = j(t);
      return a((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), s = k(t), o = l(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      const { properties: c = {}, ...u } = o, p = j(c), w = z(u);
      return a(
        (m) => m.createBlockWithProperties(n, s, w, p)
      );
    },
    getCurrentPageBlocksTree() {
      return a((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return a((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = ie(t);
      return a((s) => s.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = f(e);
      return a((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return a((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), a((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = f(e);
      return a((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = f(e);
      return a((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = f(e);
      return a((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = f(e), s = f(t), o = l(r);
      return (!o || typeof o != "object" || Array.isArray(o) || Object.entries(o).some(
        ([c, u]) => !["before", "children"].includes(c) || typeof u != "boolean"
      ) || o.before && o.children) && i("Invalid_request"), a((c) => c.moveBlock(n, s, o));
    },
    createPage(e, t, r = {}) {
      const n = k(e), s = l(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const o = l(t);
        (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request"), Object.keys(o).length && i("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const [o, c] of Object.entries(s))
        o === "customUUID" ? (typeof c != "string" && i("Invalid_request"), z({ customUUID: c })) : o === "redirect" ? c !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(o) ? i("Unsupported") : i("Invalid_request");
      return a((o) => o.createPage(n, s));
    },
    renamePage(e, t) {
      const r = f(e), n = k(t);
      return n.trim() || i("Invalid_request"), a((s) => s.renamePage(r, n));
    },
    deletePage(e) {
      const t = f(e);
      return a((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = f(e);
      return a((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = f(e);
      return a((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await a((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await a((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => a((e) => e.getCurrentBlock()),
    getCurrentPage: () => a((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = L(t), n = f(e);
      return a(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      L(t) && i("Unsupported");
      const r = f(e);
      return a((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return a((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), s = k(t), o = z(r);
      return a((c) => c.insertBlock(n, s, o));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), s = k(t), o = l(r);
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const u of Object.keys(o))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const c = "properties" in o ? o.properties : {};
      (!c || typeof c != "object" || Array.isArray(c)) && i("Invalid_request"), Object.keys(c).length > 32 && i("Resource_limit");
      for (const [u, p] of Object.entries(c))
        U(u), p !== null && !["string", "number", "boolean"].includes(typeof p) && i("Unsupported");
      return a(
        (u) => u.updateBlock(
          n,
          s,
          c
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = f(e), o = U(t), c = l(r);
      return c === null && i("Invalid_request"), typeof c != "string" && typeof c != "number" && typeof c != "boolean" && i("Unsupported"), ce(n, ["reset", "entityId"], !0), a((u) => u.upsertBlockProperty(s, o, c));
    },
    removeBlockProperty(e, t) {
      const r = f(e), n = U(t);
      return a((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = f(e);
      return a((r) => r.getPageLinkedReferences(t));
    }
  }),
  DB: b({
    q: K,
    datascriptQuery: K
  }),
  state: ge,
  ui: be,
  useSettingsSchema(e) {
    if (!v) return Promise.reject(new h("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = l(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return a((r) => r.useSettingsSchema(t));
  },
  Settings: b({
    async all() {
      const e = await a((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await a((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const r = l(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), a((n) => n.updateSetting(e, r));
    }
  }),
  UI: b({
    registerPanel(e) {
      if (!v) return Promise.reject(new h("Unsupported"));
      const t = l(e);
      (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 2 || typeof t.key != "string" || typeof t.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t.key) || !t.title.length) && i("Invalid_request"), (g(t.key) > 64 || g(t.title) > 128) && i("Resource_limit");
      const r = { key: t.key, title: t.title };
      return a((n) => n.registerSurface(r));
    },
    async setTree(e, t) {
      const r = pe(e), n = /* @__PURE__ */ new Map(), s = await q(t, 0, [r], n);
      await a((o) => o.setUiTree(r, s)), Z(n);
    },
    async panel(e, t) {
      return te("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return te("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await a((r) => r.setSurfaceVisible(e, t));
    }
  }),
  App: b({
    navigate(e) {
      return a((t) => t.navigate(X(e)));
    },
    openInSidebar(e) {
      return a((t) => t.openInSidebar(X(e)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(e, t) {
      return J("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return J("shortcut", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return x("settings", e);
    },
    onThemeModeChanged(e) {
      return x("theme", e);
    },
    onGraphChanged(e) {
      return x("graph", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const e = l(await a((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: b({
    registerEditorCommand(e, t) {
      if (!v) return Promise.reject(new h("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = l(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const o = s.codePointAt(0);
        return o < 32 || o >= 127 && o <= 159;
      })) && i("Invalid_request"), (g(r.key) > 64 || g(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return a(
        (s) => s.registerEditorCommand(
          n,
          (o) => B(o, async () => {
            const c = await t();
            return l(c), c;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: he });
Object.defineProperty(globalThis, "console", {
  value: b({
    log: (...e) => I("info", e),
    info: (...e) => I("info", e),
    warn: (...e) => I("warn", e),
    error: (...e) => I("error", e),
    debug: (...e) => I("debug", e)
  })
});
async function B(e, t) {
  P && i("Invalid_request"), P = e;
  try {
    const r = await t();
    for (; _.size; ) await Promise.all([..._]);
    return r;
  } finally {
    try {
      for (; C.length; ) {
        const r = C.shift();
        await a((n) => n.log(r.level, r.text));
      }
      D = 0;
    } finally {
      P = null;
    }
  }
}
async function ke(e) {
  if (v && i("Invalid_request"), E) return [];
  v = !0;
  try {
    return await B(e, async () => {
      S = ae(await a((r) => r.getPluginInfo())), E = !0;
      const t = [];
      for (const r of $.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(S);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      for (await Promise.all(t); _.size; ) await Promise.all([..._]);
      return [];
    });
  } catch (t) {
    for (const r of $.splice(0))
      r.reject(t);
    throw t;
  } finally {
    v = !1;
  }
}
export {
  ke as run
};
