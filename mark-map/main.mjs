const ne = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class F extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const Re = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function a(t) {
  throw new F(t);
}
function z(t) {
  let e = 0;
  for (const n of t) {
    const i = n.codePointAt(0);
    i >= 55296 && i <= 57343 && a("Invalid_request"), e += i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
  }
  return e;
}
function x(t) {
  let e = 0, n = 0;
  const i = /* @__PURE__ */ new Set();
  function s(o) {
    const l = z(o);
    return n += l, (l > 32768 || n > 65536) && a("Resource_limit"), o;
  }
  function r(o, l) {
    if ((++e > 4096 || l > 16 || (n += 16) > 65536) && a("Resource_limit"), o === null) return null;
    if (typeof o == "boolean") return o;
    if (typeof o == "string") return s(o);
    if (typeof o == "number")
      return Number.isFinite(o) || a("Invalid_request"), o;
    (typeof o != "object" || i.has(o)) && a("Invalid_request");
    const u = Array.isArray(o), _ = Object.getPrototypeOf(o);
    (u ? _ !== Array.prototype : _ !== Object.prototype && _ !== null) && a("Invalid_request"), i.add(o);
    try {
      const h = Object.getOwnPropertyDescriptors(o);
      if (Reflect.ownKeys(h).some((g) => typeof g != "string") && a("Invalid_request"), u)
        return o.length > 4096 && a("Resource_limit"), Object.keys(h).length !== o.length + 1 && a("Invalid_request"), Array.from({ length: o.length }, (g, v) => {
          const j = h[String(v)];
          return (!j || !("value" in j)) && a("Invalid_request"), r(j.value, l + 1);
        });
      const y = /* @__PURE__ */ Object.create(null);
      for (const g of Object.keys(h)) {
        const v = h[g];
        "value" in v || a("Invalid_request"), y[s(g)] = r(v.value, l + 1);
      }
      return y;
    } finally {
      i.delete(o);
    }
  }
  return r(t, 0);
}
function E(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && a("Invalid_request"), t;
  if (typeof t == "string")
    return x(t), t.length || a("Invalid_request"), t;
  const e = x(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && a("Invalid_request"), { uuid: e.uuid };
}
function ie(t) {
  if (t === void 0) return !1;
  const e = x(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && a("Invalid_request"), e.includeChildren === !0;
}
function Ue(t) {
  typeof t != "string" && a("Invalid_request"), x(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || a("Invalid_request"), e;
}
function G(t) {
  return new Proxy(Object.freeze(t), {
    get(e, n, i) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(e, n) && a("Unsupported"), Reflect.get(e, n, i);
    }
  });
}
function Tt(t) {
  const e = x(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
  for (const [n, i] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(n) && a("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && a("Invalid_request") : (!["before", "sibling", "start", "end"].includes(n) || typeof i != "boolean") && a("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && a("Invalid_request"), e;
}
function dt(t, e = !1) {
  const n = x(t);
  (!n || typeof n != "object" || Array.isArray(n)) && a("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && a("Resource_limit");
  for (const [s, r] of i)
    Et(s), r === null ? e || a("Invalid_request") : typeof r != "string" && typeof r != "number" && typeof r != "boolean" && a("Unsupported");
  return Object.fromEntries(i);
}
function Xe(t) {
  const e = x(t);
  (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
  for (const [n, i] of Object.entries(e))
    (n === "uuid" || n === "customUUID") && a("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && a("Invalid_request"), n === "keepUUID" && i && a("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function De(t) {
  const e = x(t);
  let n = 0, i = 0;
  const s = (r) => {
    ++n > 32 && a("Resource_limit"), (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
    for (const l of Object.keys(r))
      (l === "uuid" || l === "customUUID") && a("Unsupported"), ["content", "properties", "children"].includes(l) || a("Invalid_request");
    typeof r.content != "string" && a("Invalid_request");
    const o = dt(
      "properties" in r ? r.properties : {}
    );
    return i += Object.keys(o).length, i > 32 && a("Resource_limit"), "children" in r && !Array.isArray(r.children) && a("Invalid_request"), {
      content: Q(r.content),
      properties: o,
      children: Array.isArray(r.children) ? r.children.map(s) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(s);
}
function se(t) {
  const e = x(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "properties")) && a("Invalid_request"), dt("properties" in e ? e.properties : {});
}
function Et(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && a("Invalid_request"), z(t) > 64 && a("Resource_limit"), t;
}
function Q(t) {
  return typeof t != "string" && a("Invalid_request"), x(t);
}
function Le(t, e, n = !1) {
  if (t === void 0) return;
  const i = x(t);
  (!i || typeof i != "object" || Array.isArray(i)) && a("Invalid_request");
  for (const [s, r] of Object.entries(i))
    e.includes(s) || a("Invalid_request"), n && typeof r != "boolean" && a("Invalid_request"), (!n || r !== !1) && a("Unsupported");
}
function Ge(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || a("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > ne.length || e.some((n) => !ne.includes(n)) || new Set(e).size !== e.length) && a("Invalid_request"), G({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let pt = null, St = null, Rt = !1, st = !1;
const rt = /* @__PURE__ */ new Set(), Ut = [], At = [];
let Xt = 0;
function Ht(t) {
  return rt.add(t), Promise.prototype.then.call(
    t,
    () => rt.delete(t),
    () => rt.delete(t)
  ), t;
}
class Fe extends Promise {
  then(e, n) {
    return Ht(super.then(e, n));
  }
}
function d(t) {
  if (!pt) return Promise.reject(new F("Invalid_request"));
  const e = t(pt).catch((n) => {
    throw typeof n == "string" && Re.has(n) ? new F(n) : n;
  });
  return Ht(e);
}
function He(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new F("Unsupported")) : Rt ? t === void 0 ? Promise.resolve() : Promise.reject(new F("Unsupported")) : new Fe(
    (e, n) => Ut.push({ callback: t, resolve: e, reject: n })
  );
}
function at(t, e) {
  const n = e.map((i) => {
    if (i instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(i, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && a("Invalid_request"), s.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(x(i));
  }).join(" ");
  Xt += z(n), (Xt > 8192 || At.length >= 32) && a("Resource_limit"), At.push({ level: t, text: n });
}
function re(t, ...e) {
  (typeof t != "string" || !t.length) && a("Invalid_request");
  const n = x({ query: t, inputs: e });
  return d(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const xe = /* @__PURE__ */ new Map(), oe = /* @__PURE__ */ new Map();
function Ye(t) {
  return d(
    (e) => e.allocateCallback(
      (n, i) => yt(n, async () => (await t(i ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && a("Invalid_request"), e.slot));
}
function We(t, e, n) {
  n.set(t, e);
  let i = oe.get(t);
  return i || (i = Ye((s) => {
    const r = xe.get(t);
    if (r) return r(s);
  }), oe.set(t, i)), i;
}
function Yt(t) {
  for (const [e, n] of t) xe.set(e, n);
}
async function lt(t, e, n, i) {
  if (e > 64 && a("Resource_limit"), t !== null && typeof t == "object" && Wt.has(t))
    return lt(t.value, e, n, i);
  if (typeof t == "function")
    return { slot: await We(n.join("/"), t, i) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return z(t) > 65536 && a("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || a("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && a("Resource_limit");
    const s = [];
    for (let r = 0; r < t.length; r++)
      s.push(await lt(t[r], e + 1, [...n, String(r)], i));
    return s;
  }
  if (typeof t == "object") {
    const s = Object.getPrototypeOf(t);
    s !== Object.prototype && s !== null && a("Invalid_request");
    const r = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t))
      z(o) > 128 && a("Resource_limit"), r[o] = await lt(
        t[o],
        e + 1,
        [...n, o],
        i
      );
    return r;
  }
  a("Invalid_request");
}
const Dt = /* @__PURE__ */ new Map();
let Ot = !1;
function Ve() {
  if (Ot || Dt.size === 0) return;
  Ot = !0;
  const t = Promise.resolve().then(async () => {
    Ot = !1;
    for (const [e, n] of Dt)
      try {
        const i = /* @__PURE__ */ new Map(), s = await lt(await n(), 0, [e], i);
        await d((r) => r.setUiTree(e, s)), Yt(i);
      } catch (i) {
        if (i instanceof F && i.code === "Invalid_request")
          return;
        at("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  Ht(t);
}
const Wt = /* @__PURE__ */ new WeakSet();
function Ke(t) {
  let e = t;
  const n = {
    get value() {
      return e;
    },
    set value(i) {
      Object.is(i, e) || (e = i, Ve());
    }
  };
  return Wt.add(n), n;
}
function Ze(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && a("Invalid_request"), z(t) > 64 && a("Resource_limit"), t;
}
function B(t, e, n) {
  for (const i of Object.keys(t))
    e.includes(i) || a("Invalid_request");
  typeof n != "string" && a("Invalid_request");
}
function C(t, e) {
  return Object.freeze({ type: t, ...e });
}
const w = G({
  text(t) {
    return typeof t == "string" ? C("text", { content: t }) : (B(t, ["content", "size", "weight", "color", "mono", "align"], "text"), C("text", t));
  },
  button(t) {
    return B(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && a("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && a("Invalid_request"), C("button", t);
  },
  input(t) {
    return B(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && a("Invalid_request"), C("text-input", t);
  },
  checkbox(t) {
    return B(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && a("Invalid_request"), C("checkbox", t);
  },
  link(t) {
    return B(t, ["label", "url"], "link"), C("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? C("column", { children: t }) : (B(t, ["gap", "padding", "cross", "background", "children"], "column"), C("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? C("row", { children: t }) : (B(t, ["gap", "padding", "cross", "background", "children"], "row"), C("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return C("grid", { columns: 1, children: t });
    B(t, ["columns", "gap", "padding", "children"], "grid");
    const n = t.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Wt.has(n)) && a("Invalid_request"), C("grid", { ...t, children: e ?? t.children });
  },
  scroll(t) {
    return C("scroll", { child: t });
  },
  divider() {
    return C("divider", {});
  },
  spacer(t) {
    return C("spacer", t === void 0 ? {} : { size: t });
  },
  progress(t) {
    return C("progress", { value: t });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(t, e) {
    return Array.isArray(t) ? C("canvas", { children: t }) : (B(t, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onViewport", "onMeasure"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function" || t.onMeasure !== void 0 && typeof t.onMeasure != "function" || t.panEnabled !== void 0 && typeof t.panEnabled != "boolean") && a("Invalid_request"), C("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return B(t, ["key", "x", "y", "measure", "child"], "positioned"), t.measure !== void 0 && typeof t.measure != "boolean" && a("Invalid_request"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return B(
      t,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...t });
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return B(t, ["uuid", "editable"], "block"), C("block", t);
  }
});
function ae(t, e, n) {
  if (!st) return Promise.reject(new F("Unsupported"));
  typeof n != "function" && a("Invalid_request");
  const i = x(e);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && a("Invalid_request"), t === "shortcut" && typeof i.binding != "string" && a("Invalid_request");
  const s = {
    kind: t,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (s.icon = i.icon), typeof i.binding == "string" && (s.binding = i.binding), d(
    (r) => r.registerChrome(
      x(s),
      (o) => yt(o, async () => (await n(), []))
    )
  );
}
function le(t) {
  const e = x(t);
  (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
  const n = e.kind, i = Object.keys(e);
  if (n === "page") {
    const s = e.title, r = e.uuid;
    if (typeof s == "string" && s.length > 0 && i.length === 2)
      return { kind: n, title: s };
    if (typeof r == "string" && i.length === 2) return { kind: n, uuid: r };
    a("Invalid_request");
  }
  if (n === "block") {
    const s = e.uuid;
    if (typeof s == "string" && i.length === 2) return { kind: n, uuid: s };
    a("Invalid_request");
  }
  if (n === "journal") {
    const s = e.date;
    if (typeof s == "string" && i.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(s))
      return { kind: n, date: s };
    a("Invalid_request");
  }
  a("Invalid_request");
}
const ce = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, ue = { settings: !1, theme: !1, graph: !1, key: !1 };
function It(t, e) {
  return typeof e != "function" && a("Invalid_request"), ce[t].push(e), ue[t] ? Promise.resolve() : d(
    (n) => n.subscribeEvent(
      t,
      (i, s) => yt(i, async () => {
        const r = x(s);
        for (const o of ce[t]) await o(r);
        return [];
      })
    )
  ).then(() => {
    ue[t] = !0;
  });
}
async function he(t, e, n) {
  typeof n != "function" && a("Invalid_request");
  const i = x(e);
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).length !== 2 || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length) && a("Invalid_request"), (z(i.key) > 64 || z(i.title) > 128) && a("Resource_limit");
  const s = i.key, r = { key: s, title: i.title, kind: t };
  await d((u) => u.registerSurface(r)), Dt.set(s, n);
  const o = /* @__PURE__ */ new Map(), l = await lt(await n(), 0, [s], o);
  await d((u) => u.setUiTree(s, l)), Yt(o);
}
const k = G({
  ready: He,
  get baseInfo() {
    return St || a("Invalid_request"), St;
  },
  Editor: G({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && a("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await d((n) => n.setBulletThreading(e));
    },
    insertBatchBlock(t, e, n = {}) {
      const i = E(t), s = De(e), r = Xe(n);
      return d((o) => o.insertBatchBlock(i, s, r));
    },
    prependBlockInPage(t, e, n = {}) {
      const i = E(t), s = Q(e), r = se(n);
      return d(
        (o) => o.insertPageBlock(i, s, "prepend", r)
      );
    },
    appendBlockInPage(t, e, n = {}) {
      const i = E(t), s = Q(e), r = se(n);
      return d(
        (o) => o.insertPageBlock(i, s, "append", r)
      );
    },
    patchBlockProperties(t, e) {
      const n = E(t), i = dt(e, !0);
      return d((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const n = E(t), i = dt(e);
      return d((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(t, e, n = {}) {
      const i = E(t), s = Q(e), r = x(n);
      (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
      const { properties: o = {}, ...l } = r, u = dt(o), _ = Tt(l);
      return d(
        (h) => h.createBlockWithProperties(i, s, _, u)
      );
    },
    getCurrentPageBlocksTree() {
      return d((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return d((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const n = E(t), i = Ue(e);
      return d((s) => s.getBlockProperty(n, i));
    },
    getPageProperties(t) {
      const e = E(t);
      return d((n) => n.getPageProperties(e));
    },
    getTodayPage() {
      return d((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && a("Unsupported"), d((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = E(t);
      return d((n) => n.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = E(t);
      return d((n) => n.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = E(t);
      return d((n) => n.removeBlock(e));
    },
    moveBlock(t, e, n = {}) {
      const i = E(t), s = E(e), r = x(n);
      return (!r || typeof r != "object" || Array.isArray(r) || Object.entries(r).some(
        ([o, l]) => !["before", "children"].includes(o) || typeof l != "boolean"
      ) || r.before && r.children) && a("Invalid_request"), d((o) => o.moveBlock(i, s, r));
    },
    createPage(t, e, n = {}) {
      const i = Q(t), s = x(n);
      if (i.trim() || a("Invalid_request"), e !== void 0) {
        const r = x(e);
        (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request"), Object.keys(r).length && a("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && a("Invalid_request");
      for (const [r, o] of Object.entries(s))
        r === "customUUID" ? (typeof o != "string" && a("Invalid_request"), Tt({ customUUID: o })) : r === "redirect" ? o !== !1 && a("Unsupported") : ["journal", "class", "schema"].includes(r) ? a("Unsupported") : a("Invalid_request");
      return d((r) => r.createPage(i, s));
    },
    renamePage(t, e) {
      const n = E(t), i = Q(e);
      return i.trim() || a("Invalid_request"), d((s) => s.renamePage(n, i));
    },
    deletePage(t) {
      const e = E(t);
      return d((n) => n.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = E(t);
      return d((n) => n.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = E(t);
      return d((n) => n.getSiblingBlock("next", e));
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
      const n = ie(e), i = E(t);
      return d(
        (s) => n ? s.getBlockTree(i) : s.getBlock(i)
      );
    },
    getPage(t, e) {
      ie(e) && a("Unsupported");
      const n = E(t);
      return d((i) => i.getPage(n));
    },
    getBlockProperties(t) {
      const e = E(t);
      return d((n) => n.getBlockProperties(e));
    },
    insertBlock(t, e, n) {
      const i = E(t), s = Q(e), r = Tt(n);
      return d((o) => o.insertBlock(i, s, r));
    },
    updateBlock(t, e, n = {}) {
      const i = E(t), s = Q(e), r = x(n);
      (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
      for (const l of Object.keys(r))
        l === "schema" && a("Unsupported"), l !== "properties" && a("Invalid_request");
      const o = "properties" in r ? r.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request"), Object.keys(o).length > 32 && a("Resource_limit");
      for (const [l, u] of Object.entries(o))
        Et(l), u !== null && !["string", "number", "boolean"].includes(typeof u) && a("Unsupported");
      return d(
        (l) => l.updateBlock(
          i,
          s,
          o
        )
      );
    },
    upsertBlockProperty(t, e, n, i) {
      const s = E(t), r = Et(e), o = x(n);
      return o === null && a("Invalid_request"), typeof o != "string" && typeof o != "number" && typeof o != "boolean" && a("Unsupported"), Le(i, ["reset", "entityId"], !0), d((l) => l.upsertBlockProperty(s, r, o));
    },
    removeBlockProperty(t, e) {
      const n = E(t), i = Et(e);
      return d((s) => s.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(t) {
      const e = E(t);
      return d((n) => n.getPageLinkedReferences(e));
    }
  }),
  DB: G({
    q: re,
    datascriptQuery: re
  }),
  state: Ke,
  ui: w,
  useSettingsSchema(t) {
    if (!st) return Promise.reject(new F("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && a("Invalid_request");
    const e = t.map((n) => {
      const i = x(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && a("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && a("Invalid_request"), i;
    });
    return d((n) => n.useSettingsSchema(e));
  },
  Settings: G({
    async all() {
      const t = await d((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request"), t;
    },
    async get(t) {
      const e = await d((i) => i.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
      const n = e;
      return Object.prototype.hasOwnProperty.call(n, t) ? n[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && a("Invalid_request");
      const n = x(e);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && a("Unsupported"), d((i) => i.updateSetting(t, n));
    }
  }),
  UI: G({
    registerPanel(t) {
      if (!st) return Promise.reject(new F("Unsupported"));
      const e = x(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && a("Invalid_request"), (z(e.key) > 64 || z(e.title) > 128) && a("Resource_limit");
      const n = { key: e.key, title: e.title };
      return d((i) => i.registerSurface(n));
    },
    async setTree(t, e) {
      const n = Ze(t), i = /* @__PURE__ */ new Map(), s = await lt(e, 0, [n], i);
      await d((r) => r.setUiTree(n, s)), Yt(i);
    },
    async panel(t, e) {
      return he("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return he("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && a("Invalid_request"), await d((n) => n.setSurfaceVisible(t, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(t) {
      return It("key", t);
    }
  }),
  App: G({
    navigate(t) {
      return d((e) => e.navigate(le(t)));
    },
    openInSidebar(t) {
      return d((e) => e.openInSidebar(le(t)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return ae("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return ae("shortcut", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return It("settings", t);
    },
    onThemeModeChanged(t) {
      return It("theme", t);
    },
    onGraphChanged(t) {
      return It("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const t = x(await d((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request"), t;
    }
  }),
  Commands: G({
    registerEditorCommand(t, e) {
      if (!st) return Promise.reject(new F("Unsupported"));
      typeof e != "function" && a("Invalid_request");
      const n = x(t);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((s) => {
        const r = s.codePointAt(0);
        return r < 32 || r >= 127 && r <= 159;
      })) && a("Invalid_request"), (z(n.key) > 64 || z(n.label) > 128) && a("Resource_limit");
      const i = { key: n.key, label: n.label };
      return d(
        (s) => s.registerEditorCommand(
          i,
          (r) => yt(r, async () => {
            const o = await e();
            return x(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: k });
Object.defineProperty(globalThis, "console", {
  value: G({
    log: (...t) => at("info", t),
    info: (...t) => at("info", t),
    warn: (...t) => at("warn", t),
    error: (...t) => at("error", t),
    debug: (...t) => at("debug", t)
  })
});
async function yt(t, e) {
  pt && a("Invalid_request"), pt = t;
  try {
    const n = await e();
    for (; rt.size; ) await Promise.all([...rt]);
    return n;
  } finally {
    try {
      for (; At.length; ) {
        const n = At.shift();
        await d((i) => i.log(n.level, n.text));
      }
      Xt = 0;
    } finally {
      pt = null;
    }
  }
}
async function Qn(t) {
  if (st && a("Invalid_request"), Rt) return [];
  st = !0;
  try {
    return await yt(t, async () => {
      St = Ge(await d((n) => n.getPluginInfo())), Rt = !0;
      const e = [];
      for (const n of Ut.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(St);
            return n.resolve(), i;
          }).then(
            () => n.resolve(),
            (i) => {
              throw n.reject(i), i;
            }
          )
        );
      for (await Promise.all(e); rt.size; ) await Promise.all([...rt]);
      return [];
    });
  } catch (e) {
    for (const n of Ut.splice(0))
      n.reject(e);
    throw e;
  } finally {
    st = !1;
  }
}
function Qe(t) {
  var e = 0, n = t.children, i = n && n.length;
  if (!i) e = 1;
  else for (; --i >= 0; ) e += n[i].value;
  t.value = e;
}
function Je() {
  return this.eachAfter(Qe);
}
function tn(t) {
  var e = this, n, i = [e], s, r, o;
  do
    for (n = i.reverse(), i = []; e = n.pop(); )
      if (t(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
        i.push(s[r]);
  while (i.length);
  return this;
}
function en(t) {
  for (var e = this, n = [e], i, s; e = n.pop(); )
    if (t(e), i = e.children, i) for (s = i.length - 1; s >= 0; --s)
      n.push(i[s]);
  return this;
}
function nn(t) {
  for (var e = this, n = [e], i = [], s, r, o; e = n.pop(); )
    if (i.push(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
      n.push(s[r]);
  for (; e = i.pop(); )
    t(e);
  return this;
}
function sn(t) {
  return this.eachAfter(function(e) {
    for (var n = +t(e.data) || 0, i = e.children, s = i && i.length; --s >= 0; ) n += i[s].value;
    e.value = n;
  });
}
function rn(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function on(t) {
  for (var e = this, n = an(e, t), i = [e]; e !== n; )
    e = e.parent, i.push(e);
  for (var s = i.length; t !== n; )
    i.splice(s, 0, t), t = t.parent;
  return i;
}
function an(t, e) {
  if (t === e) return t;
  var n = t.ancestors(), i = e.ancestors(), s = null;
  for (t = n.pop(), e = i.pop(); t === e; )
    s = t, t = n.pop(), e = i.pop();
  return s;
}
function ln() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function cn() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function un() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function hn() {
  var t = this, e = [];
  return t.each(function(n) {
    n !== t && e.push({ source: n.parent, target: n });
  }), e;
}
function Vt(t, e) {
  var n = new Pt(t), i = +t.value && (n.value = t.value), s, r = [n], o, l, u, _;
  for (e == null && (e = _n); s = r.pop(); )
    if (i && (s.value = +s.data.value), (l = e(s.data)) && (_ = l.length))
      for (s.children = new Array(_), u = _ - 1; u >= 0; --u)
        r.push(o = s.children[u] = new Pt(l[u])), o.parent = s, o.depth = s.depth + 1;
  return n.eachBefore(pn);
}
function fn() {
  return Vt(this).eachBefore(dn);
}
function _n(t) {
  return t.children;
}
function dn(t) {
  t.data = t.data.data;
}
function pn(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function Pt(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
Pt.prototype = Vt.prototype = {
  constructor: Pt,
  count: Je,
  each: tn,
  eachAfter: nn,
  eachBefore: en,
  sum: sn,
  sort: rn,
  path: on,
  ancestors: ln,
  descendants: cn,
  leaves: un,
  links: hn,
  copy: fn
};
const yn = "2.1.2", gn = {
  version: yn
}, { version: mn } = gn, bn = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function ke(t) {
  const e = Object.assign({}, bn, t);
  function n(l) {
    const u = e[l];
    return typeof u == "function" ? u : () => u;
  }
  function i(l) {
    const u = o(r(), l, (_) => _.children);
    return u.update(), u.data;
  }
  function s() {
    const l = n("nodeSize"), u = n("spacing");
    return class ve extends Vt.prototype.constructor {
      constructor(h) {
        super(h);
      }
      copy() {
        const h = o(this.constructor, this, (y) => y.children);
        return h.each((y) => y.data = y.data.data), h;
      }
      get size() {
        return l(this);
      }
      spacing(h) {
        return u(this, h);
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
          (h, y) => ve.maxExtents(h, y.extents),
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
      static maxExtents(h, y) {
        return {
          top: Math.min(h.top, y.top),
          bottom: Math.max(h.bottom, y.bottom),
          left: Math.min(h.left, y.left),
          right: Math.max(h.right, y.right)
        };
      }
    };
  }
  function r() {
    const l = s(), u = n("nodeSize"), _ = n("spacing");
    return class extends l {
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
        return u(this.data);
      }
      spacing(h) {
        return _(this.data, h.data);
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
        return we(this), Ie(this), this;
      }
    };
  }
  function o(l, u, _) {
    const h = (y, g) => {
      const v = new l(y);
      Object.assign(v, {
        parent: g,
        depth: g === null ? 0 : g.depth + 1,
        height: 0,
        length: 1
      });
      const j = _(y) || [];
      return v.children = j.length === 0 ? null : j.map((S) => h(S, v)), v.children && Object.assign(v, v.children.reduce(
        (S, R) => ({
          height: Math.max(S.height, R.height + 1),
          length: S.length + R.length
        }),
        v
      )), v;
    };
    return h(u, null);
  }
  return Object.assign(i, {
    nodeSize(l) {
      return arguments.length ? (e.nodeSize = l, i) : e.nodeSize;
    },
    spacing(l) {
      return arguments.length ? (e.spacing = l, i) : e.spacing;
    },
    children(l) {
      return arguments.length ? (e.children = l, i) : e.children;
    },
    hierarchy(l, u) {
      const _ = typeof u > "u" ? e.children : u;
      return o(s(), l, _);
    },
    dump(l) {
      const u = n("nodeSize"), _ = (h) => (y) => {
        const g = h + "  ", v = h + "    ", { x: j, y: S } = y, R = u(y), M = y.children || [], Y = M.length === 0 ? " " : `,${g}children: [${v}${M.map(_(v)).join(v)}${g}],${h}`;
        return `{ size: [${R.join(", ")}],${g}x: ${j}, y: ${S}${Y}},`;
      };
      return _(`
`)(l);
    }
  }), i;
}
ke.version = mn;
const we = (t, e = 0) => (t.y = e, (t.children || []).reduce((n, i) => {
  const [s, r] = n;
  we(i, t.y + t.ySize);
  const o = (s === 0 ? i.lExt : i.rExt).bottom;
  s !== 0 && vn(t, s, r);
  const l = $n(o, s, r);
  return [s + 1, l];
}, [0, null]), xn(t), Pn(t), t), Ie = (t, e, n) => {
  typeof e > "u" && (e = -t.relX - t.prelim, n = 0);
  const i = e + t.relX;
  return t.relX = i + t.prelim - n, t.prelim = 0, t.x = n + t.relX, (t.children || []).forEach((s) => Ie(s, i, t.x)), t;
}, xn = (t) => {
  (t.children || []).reduce((e, n) => {
    const [i, s] = e, r = i + n.shift, o = s + r + n.change;
    return n.relX += o, [r, o];
  }, [0, 0]);
}, vn = (t, e, n) => {
  const i = t.children[e - 1], s = t.children[e];
  let r = i, o = i.relX, l = s, u = s.relX, _ = !0;
  for (; r && l; ) {
    r.bottom > n.lowY && (n = n.next);
    const h = o + r.prelim - (u + l.prelim) + r.xSize / 2 + l.xSize / 2 + r.spacing(l);
    (h > 0 || h < 0 && _) && (u += h, kn(s, h), wn(t, e, n.index, h)), _ = !1;
    const y = r.bottom, g = l.bottom;
    y <= g && (r = En(r), r && (o += r.relX)), y >= g && (l = In(l), l && (u += l.relX));
  }
  !r && l ? Sn(t, e, l, u) : r && !l && An(t, e, r, o);
}, kn = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, wn = (t, e, n, i) => {
  const s = t.children[e], r = e - n;
  if (r > 1) {
    const o = i / r;
    t.children[n + 1].shift += o, s.shift -= o, s.change -= i - o;
  }
}, In = (t) => t.hasChildren ? t.firstChild : t.lThr, En = (t) => t.hasChildren ? t.lastChild : t.rThr, Sn = (t, e, n, i) => {
  const s = t.firstChild, r = s.lExt, o = t.children[e];
  r.lThr = n;
  const l = i - n.relX - s.lExtRelX;
  r.relX += l, r.prelim -= l, s.lExt = o.lExt, s.lExtRelX = o.lExtRelX;
}, An = (t, e, n, i) => {
  const s = t.children[e], r = s.rExt, o = t.children[e - 1];
  r.rThr = n;
  const l = i - n.relX - s.rExtRelX;
  r.relX += l, r.prelim -= l, s.rExt = o.rExt, s.rExtRelX = o.rExtRelX;
}, Pn = (t) => {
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
}, $n = (t, e, n) => {
  for (; n !== null && t >= n.lowY; )
    n = n.next;
  return {
    lowY: t,
    index: e,
    next: n
  };
}, _t = Math.PI, Lt = 2 * _t, it = 1e-6, qn = Lt - it;
function Ee(t) {
  this._ += t[0];
  for (let e = 1, n = t.length; e < n; ++e)
    this._ += arguments[e] + t[e];
}
function Cn(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return Ee;
  const n = 10 ** e;
  return function(i) {
    this._ += i[0];
    for (let s = 1, r = i.length; s < r; ++s)
      this._ += Math.round(arguments[s] * n) / n + i[s];
  };
}
function Se(t, e, n, i) {
  return t === n && e === i;
}
function jn(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return Se;
  const n = 10 ** e, i = function(s) {
    return Math.round(s * n);
  };
  return function(s, r, o, l) {
    return i(s) === i(o) && i(r) === i(l);
  };
}
class Mn {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? Ee : Cn(e), this._equal = e == null ? Se : jn(e);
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
    let o = this._x1, l = this._y1, u = i - e, _ = s - n, h = o - e, y = l - n, g = h * h + y * y;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = n}`;
    else if (g > it) if (!(Math.abs(y * u - _ * h) > it) || !r)
      this._append`L${this._x1 = e},${this._y1 = n}`;
    else {
      let v = i - o, j = s - l, S = u * u + _ * _, R = v * v + j * j, M = Math.sqrt(S), Y = Math.sqrt(g), gt = r * Math.tan((_t - Math.acos((S + g - R) / (2 * M * Y))) / 2), W = gt / Y, ct = gt / M;
      Math.abs(W - 1) > it && this._append`L${e + W * h},${n + W * y}`, this._append`A${r},${r},0,0,${+(y * v > h * j)},${this._x1 = e + ct * u},${this._y1 = n + ct * _}`;
    }
  }
  arc(e, n, i, s, r, o) {
    if (e = +e, n = +n, i = +i, o = !!o, i < 0) throw new Error(`negative radius: ${i}`);
    let l = i * Math.cos(s), u = i * Math.sin(s), _ = e + l, h = n + u, y = 1 ^ o, g = o ? s - r : r - s;
    if (this._x1 === null ? this._append`M${_},${h}` : (Math.abs(this._x1 - _) > it || Math.abs(this._y1 - h) > it) && this._append`L${_},${h}`, !!i) {
      if (g < 0 && (g = g % Lt + Lt), g > qn)
        this._append`A${i},${i},0,1,${y},${e - l},${n - u}A${i},${i},0,1,${y},${this._x1 = _},${this._y1 = h}`;
      else if (g > it) {
        const v = e + i * Math.cos(r), j = n + i * Math.sin(r);
        if (g >= _t && this._equal(_, h, v, j)) {
          g /= 2;
          let S = s + g;
          this._append`A${i},${i},0,${+(g >= _t)},${y},${e + i * Math.cos(S)},${n + i * Math.sin(S)}`;
        }
        this._append`A${i},${i},0,${+(g >= _t)},${y},${this._x1 = v},${this._y1 = j}`;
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
function fe(t) {
  return function() {
    return t;
  };
}
const _e = 1e-12;
function Nn(t) {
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
  }, () => new Mn(e);
}
var Tn = Array.prototype.slice;
function On(t) {
  return t[0];
}
function Bn(t) {
  return t[1];
}
class zn {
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
function Rn(t) {
  return new zn(t, !0);
}
function Un(t) {
  return t.source;
}
function Xn(t) {
  return t.target;
}
function Dn(t) {
  let e = Un, n = Xn, i = On, s = Bn, r = null, o = null, l = Nn(u);
  function u() {
    let _;
    const h = Tn.call(arguments), y = e.apply(this, h), g = n.apply(this, h);
    if (r == null && (o = t(_ = l())), o.lineStart(), h[0] = y, o.point(+i.apply(this, h), +s.apply(this, h)), h[0] = g, o.point(+i.apply(this, h), +s.apply(this, h)), o.lineEnd(), _) return o = null, _ + "" || null;
  }
  return u.source = function(_) {
    return arguments.length ? (e = _, u) : e;
  }, u.target = function(_) {
    return arguments.length ? (n = _, u) : n;
  }, u.x = function(_) {
    return arguments.length ? (i = typeof _ == "function" ? _ : fe(+_), u) : i;
  }, u.y = function(_) {
    return arguments.length ? (s = typeof _ == "function" ? _ : fe(+_), u) : s;
  }, u.context = function(_) {
    return arguments.length ? (_ == null ? r = o = null : o = t(r = _), u) : r;
  }, u;
}
function Ln() {
  return Dn(Rn);
}
function $t() {
}
function de(t, e, n) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + n) / 6
  );
}
function Kt(t) {
  this._context = t;
}
Kt.prototype = {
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
        de(this, this._x1, this._y1);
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
        de(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function Ae(t, e) {
  this._basis = new Kt(t), this._beta = e;
}
Ae.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var t = this._x, e = this._y, n = t.length - 1;
    if (n > 0)
      for (var i = t[0], s = e[0], r = t[n] - i, o = e[n] - s, l = -1, u; ++l <= n; )
        u = l / n, this._basis.point(
          this._beta * t[l] + (1 - this._beta) * (i + u * r),
          this._beta * e[l] + (1 - this._beta) * (s + u * o)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(t, e) {
    this._x.push(+t), this._y.push(+e);
  }
};
(function t(e) {
  function n(i) {
    return e === 1 ? new Kt(i) : new Ae(i, e);
  }
  return n.beta = function(i) {
    return t(+i);
  }, n;
})(0.85);
function qt(t, e, n) {
  t._context.bezierCurveTo(
    t._x1 + t._k * (t._x2 - t._x0),
    t._y1 + t._k * (t._y2 - t._y0),
    t._x2 + t._k * (t._x1 - e),
    t._y2 + t._k * (t._y1 - n),
    t._x2,
    t._y2
  );
}
function Zt(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
Zt.prototype = {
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
        qt(this, this._x1, this._y1);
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
        qt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new Zt(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function Qt(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
Qt.prototype = {
  areaStart: $t,
  areaEnd: $t,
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
        qt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new Qt(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function Jt(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
Jt.prototype = {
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
        qt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new Jt(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function te(t, e, n) {
  var i = t._x1, s = t._y1, r = t._x2, o = t._y2;
  if (t._l01_a > _e) {
    var l = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, u = 3 * t._l01_a * (t._l01_a + t._l12_a);
    i = (i * l - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / u, s = (s * l - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / u;
  }
  if (t._l23_a > _e) {
    var _ = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, h = 3 * t._l23_a * (t._l23_a + t._l12_a);
    r = (r * _ + t._x1 * t._l23_2a - e * t._l12_2a) / h, o = (o * _ + t._y1 * t._l23_2a - n * t._l12_2a) / h;
  }
  t._context.bezierCurveTo(i, s, r, o, t._x2, t._y2);
}
function Pe(t, e) {
  this._context = t, this._alpha = e;
}
Pe.prototype = {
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
        te(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Pe(i, e) : new Zt(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function $e(t, e) {
  this._context = t, this._alpha = e;
}
$e.prototype = {
  areaStart: $t,
  areaEnd: $t,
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
        te(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new $e(i, e) : new Qt(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function qe(t, e) {
  this._context = t, this._alpha = e;
}
qe.prototype = {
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
        te(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new qe(i, e) : new Jt(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function pe(t) {
  return t < 0 ? -1 : 1;
}
function ye(t, e, n) {
  var i = t._x1 - t._x0, s = e - t._x1, r = (t._y1 - t._y0) / (i || s < 0 && -0), o = (n - t._y1) / (s || i < 0 && -0), l = (r * s + o * i) / (i + s);
  return (pe(r) + pe(o)) * Math.min(Math.abs(r), Math.abs(o), 0.5 * Math.abs(l)) || 0;
}
function ge(t, e) {
  var n = t._x1 - t._x0;
  return n ? (3 * (t._y1 - t._y0) / n - e) / 2 : e;
}
function Bt(t, e, n) {
  var i = t._x0, s = t._y0, r = t._x1, o = t._y1, l = (r - i) / 3;
  t._context.bezierCurveTo(i + l, s + l * e, r - l, o - l * n, r, o);
}
function Gt(t) {
  this._context = t;
}
Gt.prototype = {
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
        Bt(this, this._t0, ge(this, this._t0));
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
          this._point = 3, Bt(this, ge(this, n = ye(this, t, e)), n);
          break;
        default:
          Bt(this, this._t0, n = ye(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = n;
    }
  }
};
Object.create(Gt.prototype).point = function(t, e) {
  Gt.prototype.point.call(this, e, t);
};
const me = [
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
], ot = [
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
], Gn = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function Fn(t) {
  const e = [...t.matchAll(Gn)];
  if (e.length === 0) return t;
  let n = t;
  for (const i of e)
    try {
      const s = await k.Editor.getBlock(i[1]), r = s?.content ? ee(s.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(r);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function ee(t) {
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
function Hn(t) {
  const e = t.content ?? "", n = t.properties;
  if (n) {
    for (const r of Object.keys(n))
      if (r.toLowerCase().indexOf("markmapdisplay") !== -1 && n[r] === "hidden")
        return !1;
  }
  if (e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const i = ee(e).replace(/^[#\s]+/, "").trim(), s = Array.isArray(t.children) && t.children.length > 0;
  return i.length > 0 || s;
}
async function Ft(t, e = "r") {
  if (!Hn(t)) return null;
  const n = await Fn(t.content ?? ""), i = ee(n).replace(/^[#\s]+/, "").trim(), s = t.collapsed === !0, r = [];
  if (!s && Array.isArray(t.children))
    for (let o = 0; o < t.children.length; o++) {
      const l = await Ft(t.children[o], `${e}.${o}`);
      l && r.push(l);
    }
  return !i && r.length === 0 ? null : {
    title: i || " ",
    uuid: t.uuid ?? null,
    /* uuid keys are stable across relayout; anonymous nodes fall back to
       their tree path, stable as long as the structure is */
    key: t.uuid ?? `anon-${e}`,
    children: r
  };
}
function Yn(t) {
  return { width: Math.min(320, Math.max(40, t.length * 7.5 + 16)), height: 28 };
}
function Wn(t, e, n) {
  const i = n[t];
  return i ? { width: i.width, height: i.height } : Yn(e);
}
function Ce(t, e, n, i) {
  const { width: s, height: r } = Wn(t.key, t.title, i);
  return {
    title: t.title,
    uuid: t.uuid,
    key: t.key,
    width: s,
    height: r,
    depth: e,
    branch: n,
    children: t.children.map(
      (o, l) => Ce(o, e + 1, e === 0 ? l : n, i)
    )
  };
}
const zt = 12, be = 60;
function Vn(t) {
  const e = ke({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (l) => [l.data.height + zt, l.data.width + be],
    spacing: (l, u) => l.parent === u.parent ? 0 : be / 2
  }), n = e.hierarchy(t);
  e(n);
  const i = [];
  let s = 1 / 0, r = -1 / 0, o = -1 / 0;
  return n.each((l) => {
    const u = l.y, _ = l.x;
    i.push({ node: l.data, cx: u, cy: _ }), s = Math.min(s, _ - (l.data.height + zt) / 2), r = Math.max(r, _ + (l.data.height + zt) / 2), o = Math.max(o, u + l.data.width);
  }), { nodes: i, width: o, height: r - s };
}
const Kn = Ln().x((t) => t[0]).y((t) => t[1]);
function Zn(t, e, n, i) {
  const s = String(Kn({ source: [t, e], target: [n, i] })), r = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    s
  );
  if (!r) return [];
  const o = r.slice(1).map(Number);
  return [
    { type: "move", x: o[0] - t, y: o[1] - e },
    { type: "cubic", x1: o[2] - t, y1: o[3] - e, x2: o[4] - t, y2: o[5] - e, x: o[6] - t, y: o[7] - e }
  ];
}
k.ready(async () => {
  const t = k.state(null), e = k.state(!1), n = k.state({}), i = k.state("light-gray");
  k.Settings.get("markmapTheme").then((p) => {
    typeof p == "string" && ot.some((c) => c.key === p) && (i.value = p);
  });
  const s = {}, r = k.state(0), o = { offsetX: 0, offsetY: 0, scale: 1 }, l = k.state(0), u = k.state(null), _ = ["#000000", "#ff0000", "#ff8c00", "#ffd700", "#00a000", "#0000cd", "#8b00ff", "#8b4513"], h = k.state(!1);
  let y = !0;
  try {
    w.canvas({ panEnabled: !0, children: [] });
  } catch {
    y = !1;
  }
  const g = k.state("draw"), v = k.state(0), j = k.state(2), S = k.state([]), R = [];
  let M = null, Y = 0;
  const gt = (p) => {
    M && (Y += 1, !(Y < 6) && (Y = 0, S.value = [...S.value]));
  };
  async function W() {
    e.value = !0;
    try {
      const p = await k.Editor.getCurrentBlock();
      if (p?.uuid) {
        const I = await k.Editor.getBlockTree(p.uuid), A = I ? await Ft(I) : null;
        t.value = A, e.value = !1;
        return;
      }
      const c = await k.Editor.getCurrentPageBlocksTree(), b = [];
      for (const I of c ?? []) {
        const A = await Ft(I);
        A && b.push(A);
      }
      if (b.length === 0)
        t.value = null;
      else if (b.length === 1)
        t.value = b[0];
      else {
        const I = await k.Editor.getCurrentPage();
        t.value = {
          title: I?.name ?? "page",
          uuid: null,
          key: "virtual-root",
          children: b
        };
      }
    } catch {
      t.value = null;
    }
    e.value = !1;
  }
  const ct = () => {
    W().then(() => {
      jt();
    });
  };
  await k.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    ct
  ), await k.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "mod+m" },
    ct
  ), k.App.onGraphChanged(() => {
    W();
  });
  let mt = /* @__PURE__ */ new Map();
  const je = (p) => {
    mt = /* @__PURE__ */ new Map();
    const c = (b, I) => {
      b.uuid && mt.set(b.uuid, { node: b, parent: I });
      for (const A of b.children) c(A, b);
    };
    c(p, null);
  }, bt = (p) => {
    o.scale = Math.min(4, Math.max(0.2, o.scale * p)), l.value += 1;
  }, Me = 720, Ne = 480;
  let Ct = { width: 400, height: 200 };
  const jt = () => {
    const p = Math.min(
      2,
      Math.max(0.2, Math.min(Me / Ct.width, Ne / Ct.height))
    );
    o.scale = p, o.offsetX = 8, o.offsetY = 8, l.value += 1;
  }, Te = (p) => {
    const c = t.value;
    if (!c) return;
    const b = {}, I = (A, X) => {
      X >= p && A.uuid && A.children.length > 0 && (b[A.uuid] = !0);
      for (const V of A.children) I(V, X + 1);
    };
    I(c, 0), n.value = b;
  }, J = (p) => {
    const c = t.value;
    if (!c) return;
    const b = u.value;
    if (!b) {
      c.uuid ? u.value = c.uuid : c.children[0]?.uuid && (u.value = c.children[0].uuid ?? null);
      return;
    }
    const I = mt.get(b);
    if (I) {
      if (p === "parent" && I.parent?.uuid)
        u.value = I.parent.uuid;
      else if (p === "child" && I.node.children[0]?.uuid)
        u.value = I.node.children[0].uuid ?? null;
      else if ((p === "next" || p === "prev") && I.parent) {
        const A = I.parent.children, X = A.findIndex((K) => K.uuid === b), O = A[X + (p === "next" ? 1 : -1)];
        O?.uuid && (u.value = O.uuid);
      }
    }
  }, Oe = (p) => {
    const c = p.points;
    if (c.length < 2) return [];
    const [b, I] = c[0], [A, X] = c[c.length - 1], V = (P, $) => [P - b, $ - I];
    if (p.mode === "draw") {
      const P = [{ type: "move", x: 0, y: 0 }];
      for (let $ = 1; $ < c.length; $++) {
        const [H, T] = V(c[$][0], c[$][1]);
        P.push({ type: "line", x: H, y: T });
      }
      return P;
    }
    if (p.mode === "line" || p.mode === "arrow") {
      const [P, $] = V(A, X), H = [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: P, y: $ }
      ];
      if (p.mode === "arrow") {
        const T = Math.hypot(P, $) || 1, ht = P / T, ft = $ / T, kt = Math.min(14, T / 2) + p.width;
        for (const Nt of [1, -1]) {
          const et = 30 * Math.PI / 180 * Nt, f = ht * Math.cos(et) - ft * Math.sin(et), m = ht * Math.sin(et) + ft * Math.cos(et);
          H.push({ type: "move", x: P, y: $ }), H.push({ type: "line", x: P - f * kt, y: $ - m * kt });
        }
      }
      return H;
    }
    const [O, K] = V(A, X);
    if (p.mode === "rectangle")
      return [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: O, y: 0 },
        { type: "line", x: O, y: K },
        { type: "line", x: 0, y: K },
        { type: "line", x: 0, y: 0 }
      ];
    const xt = [], Mt = O / 2, vt = K / 2, ut = Math.abs(O) / 2, tt = Math.abs(K) / 2, Z = 32;
    for (let P = 0; P <= Z; P++) {
      const $ = P / Z * Math.PI * 2, H = Mt + ut * Math.cos($), T = vt + tt * Math.sin($);
      xt.push({ type: P === 0 ? "move" : "line", x: H, y: T });
    }
    return xt;
  }, Be = (p) => {
    if (!h.value) return;
    const c = p;
    !c || typeof c.x != "number" || typeof c.y != "number" || (c.type === "down" ? (M = {
      mode: g.value,
      color: _[v.value % _.length],
      width: j.value,
      points: [[c.x, c.y]]
    }, R.length = 0) : c.type === "move" && M ? (M.points.push([c.x, c.y]), gt()) : (c.type === "up" || c.type === "cancel") && M && (M.points.push([c.x, c.y]), S.value = [...S.value, M], M = null));
  };
  k.UI.onKey((p) => {
    const c = p.key;
    if ((p.ctrl || p.meta) && c === "p") {
      h.value = !h.value;
      return;
    }
    if (h.value && (p.ctrl || p.meta) && c === "z") {
      if (p.shift) {
        const b = R.pop();
        b && (S.value = [...S.value, b]);
      } else {
        const b = [...S.value], I = b.pop();
        I && (R.push(I), S.value = b);
      }
      return;
    }
    if (h.value && !p.ctrl && !p.meta) {
      if (c >= "1" && c <= "8" && c.length === 1) {
        v.value = Number(c) - 1;
        return;
      }
      const b = {
        d: "draw",
        l: "line",
        t: "rectangle",
        r: "ellipse",
        a: "arrow"
      };
      if (c === "c") {
        S.value = [], R.length = 0;
        return;
      }
      if (b[c]) {
        g.value = b[c];
        return;
      }
    }
    p.ctrl || p.meta || p.alt || (c === "q" ? k.UI.setSurfaceVisible("main", !1) : c === "r" || c === "`" ? W() : c === "-" ? bt(1 / 1.25) : c === "=" ? bt(1.25) : c === " " || c === "0" ? jt() : c >= "1" && c <= "5" && c.length === 1 ? Te(Number(c)) : c === "9" ? n.value = {} : c === "h" ? J("parent") : c === "l" ? J("child") : c === "j" ? J("next") : c === "k" || c === "p" ? J("prev") : c === "n" ? J("next") : c === "b" ? J("parent") : c === "," || c === "." ? u.value = null : c === "ArrowLeft" || c === "H" && p.shift ? (o.offsetX += 80, l.value += 1) : c === "ArrowRight" || c === "L" && p.shift ? (o.offsetX -= 80, l.value += 1) : c === "ArrowUp" || c === "K" && p.shift ? (o.offsetY += 80, l.value += 1) : (c === "ArrowDown" || c === "J" && p.shift) && (o.offsetY -= 80, l.value += 1));
  }), await k.UI.popup({ key: "main", title: "Markmap" }, () => {
    const p = t.value;
    if (!p)
      return w.column({ gap: 8, padding: 12 }, [
        w.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    je(p), l.value;
    const c = ot.find((f) => f.key === i.value) ?? ot[0], b = n.value, I = /* @__PURE__ */ new Map(), A = (f) => {
      f.uuid && I.set(f.uuid, f.children.length);
      for (const m of f.children) A(m);
    };
    A(p);
    const X = (f) => ({
      ...f,
      children: f.uuid && b[f.uuid] ? [] : f.children.map(X)
    });
    r.value;
    const V = Ce(X(p), 0, 0, s), { nodes: O, width: K, height: xt } = Vn(V);
    Ct = { width: Math.max(80, K), height: Math.max(60, xt) };
    const Mt = /* @__PURE__ */ new Map(), vt = /* @__PURE__ */ new Map();
    for (const f of O) {
      Mt.set(f.node, f);
      for (const m of f.node.children)
        O.find((U) => U.node === m) && vt.set(m, f);
    }
    let ut = 1 / 0;
    for (const f of O) ut = Math.min(ut, f.cy - f.node.height / 2);
    const tt = -ut + 8, Z = 8, P = u.value, $ = /* @__PURE__ */ new Set();
    if (P) {
      const f = mt.get(P);
      if (f) {
        const m = (q) => {
          q.uuid && $.add(q.uuid);
          for (const U of q.children) m(U);
        };
        m(f.node);
      }
    }
    const H = (f) => P ? ((q, U, N) => {
      const D = [1, 3, 5].map((L) => parseInt(q.slice(L, L + 2), 16)), nt = [1, 3, 5].map((L) => parseInt(U.slice(L, L + 2), 16));
      return "#" + D.map((L, wt) => Math.round(L + (nt[wt] - L) * N).toString(16).padStart(2, "0")).join("");
    })(f, c.bg, 0.75) : f, T = [];
    for (const f of O) {
      const m = me[f.node.branch % me.length];
      f.cx + Z, f.cy + tt;
      const q = vt.get(f.node);
      if (q) {
        const N = q.cx + Z + q.node.width, D = q.cy + tt, nt = f.cx + Z, L = f.cy + tt, wt = Zn(N, D, nt, L);
        if (wt.length > 0) {
          const ze = !P || (f.node.uuid ? $.has(f.node.uuid) : !1) && (q.node.uuid ? $.has(q.node.uuid) : !0);
          T.push(
            w.path({
              key: `edge-${f.cx}-${f.cy}`,
              x: N,
              y: D,
              commands: wt,
              stroke: ze ? m : H(m),
              strokeWidth: 1.5
            })
          );
        }
      }
      if (T.push(
        w.positioned({
          key: `node-${f.node.key}`,
          x: f.cx + Z,
          y: f.cy + tt - f.node.height / 2,
          measure: !0,
          child: w.button({
            label: f.node.title,
            variant: "ghost",
            onPress: () => {
              f.node.uuid && k.App.navigate({ kind: "block", uuid: f.node.uuid });
            }
          })
        })
      ), (f.node.uuid && I.get(f.node.uuid) || 0) > 0 && f.node.uuid) {
        const N = f.node.uuid, D = b[N] === !0;
        T.push(
          w.positioned({
            key: `toggle-${N}`,
            x: f.cx + Z + f.node.width + 2,
            y: f.cy + tt - 9,
            child: w.button({
              label: D ? "●" : "○",
              variant: "ghost",
              onPress: () => {
                n.value = { ...n.value, [N]: !D };
              }
            })
          })
        );
      }
    }
    const ht = S.value, ft = M ? [...ht, M] : ht;
    for (let f = 0; f < ft.length; f++) {
      const m = ft[f], q = Oe(m);
      q.length === 0 || m.points.length === 0 || T.push(
        w.path({
          key: `pen-${f}-${m.points.length}`,
          x: m.points[0][0],
          y: m.points[0][1],
          commands: q,
          stroke: m.color,
          strokeWidth: m.width
        })
      );
    }
    const kt = ot.map(
      (f) => w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "●", color: f.bg, size: 14 })],
        onPress: () => {
          i.value = f.key, k.Settings.set("markmapTheme", f.key);
        }
      })
    ), Nt = w.row({ gap: 2, padding: 4, background: c.bg }, [
      ...kt,
      w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "🎲", color: c.fg, size: 14 })],
        onPress: () => {
          const f = ot[Math.floor(Math.random() * ot.length)];
          i.value = f.key, k.Settings.set("markmapTheme", f.key);
        }
      }),
      w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "−", color: c.fg, size: 14 })],
        onPress: () => bt(1 / 1.25)
      }),
      w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "+", color: c.fg, size: 14 })],
        onPress: () => bt(1.25)
      }),
      w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "⤢", color: c.fg, size: 14 })],
        onPress: () => jt()
      }),
      w.button({
        label: "",
        variant: "ghost",
        children: [w.text({ content: "✏", color: h.value ? "#d62728" : c.fg, size: 14 })],
        onPress: () => {
          h.value = !h.value;
        }
      }),
      ...h.value ? _.map(
        (f, m) => w.button({
          label: "",
          variant: "ghost",
          children: [w.text({
            content: "●",
            color: f,
            size: m === v.value ? 16 : 11
          })],
          onPress: () => {
            v.value = m;
          }
        })
      ) : []
    ]), et = {
      children: T,
      background: c.bg,
      offsetX: o.offsetX,
      offsetY: o.offsetY,
      scale: o.scale,
      onPointer: Be,
      onMeasure: (f) => {
        const m = f;
        if (!m || typeof m != "object" || !m.measurements) return;
        let q = !1;
        for (const U of Object.keys(m.measurements)) {
          const N = m.measurements[U];
          if (!N || typeof N.width != "number") continue;
          const D = U.startsWith("node-") ? U.slice(5) : U, nt = s[D];
          (!nt || Math.abs(nt.width - N.width) > 0.5 || Math.abs(nt.height - N.height) > 0.5) && (s[D] = { width: N.width, height: N.height }, q = !0);
        }
        q && (r.value += 1);
      },
      onViewport: (f) => {
        const m = f;
        m && typeof m.offsetX == "number" && (o.offsetX = m.offsetX, o.offsetY = m.offsetY ?? o.offsetY, o.scale = m.scale ?? o.scale);
      }
    };
    return y && (et.panEnabled = !h.value), w.column({ background: c.bg }, [
      Nt,
      w.scroll(w.canvas(et))
    ]);
  }), await W();
});
export {
  Qn as run
};
