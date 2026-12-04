const ie = [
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
const Ue = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function l(t) {
  throw new F(t);
}
function z(t) {
  let e = 0;
  for (const n of t) {
    const i = n.codePointAt(0);
    i >= 55296 && i <= 57343 && l("Invalid_request"), e += i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
  }
  return e;
}
function k(t) {
  let e = 0, n = 0;
  const i = /* @__PURE__ */ new Set();
  function s(o) {
    const a = z(o);
    return n += a, (a > 32768 || n > 65536) && l("Resource_limit"), o;
  }
  function r(o, a) {
    if ((++e > 4096 || a > 16 || (n += 16) > 65536) && l("Resource_limit"), o === null) return null;
    if (typeof o == "boolean") return o;
    if (typeof o == "string") return s(o);
    if (typeof o == "number")
      return Number.isFinite(o) || l("Invalid_request"), o;
    (typeof o != "object" || i.has(o)) && l("Invalid_request");
    const u = Array.isArray(o), f = Object.getPrototypeOf(o);
    (u ? f !== Array.prototype : f !== Object.prototype && f !== null) && l("Invalid_request"), i.add(o);
    try {
      const h = Object.getOwnPropertyDescriptors(o);
      if (Reflect.ownKeys(h).some((g) => typeof g != "string") && l("Invalid_request"), u)
        return o.length > 4096 && l("Resource_limit"), Object.keys(h).length !== o.length + 1 && l("Invalid_request"), Array.from({ length: o.length }, (g, w) => {
          const C = h[String(w)];
          return (!C || !("value" in C)) && l("Invalid_request"), r(C.value, a + 1);
        });
      const y = /* @__PURE__ */ Object.create(null);
      for (const g of Object.keys(h)) {
        const w = h[g];
        "value" in w || l("Invalid_request"), y[s(g)] = r(w.value, a + 1);
      }
      return y;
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
    return k(t), t.length || l("Invalid_request"), t;
  const e = k(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && l("Invalid_request"), { uuid: e.uuid };
}
function se(t) {
  if (t === void 0) return !1;
  const e = k(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && l("Invalid_request"), e.includeChildren === !0;
}
function Xe(t) {
  typeof t != "string" && l("Invalid_request"), k(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || l("Invalid_request"), e;
}
function G(t) {
  return new Proxy(Object.freeze(t), {
    get(e, n, i) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(e, n) && l("Unsupported"), Reflect.get(e, n, i);
    }
  });
}
function Ot(t) {
  const e = k(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
  for (const [n, i] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(n) && l("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && l("Invalid_request") : (!["before", "sibling", "start", "end"].includes(n) || typeof i != "boolean") && l("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && l("Invalid_request"), e;
}
function dt(t, e = !1) {
  const n = k(t);
  (!n || typeof n != "object" || Array.isArray(n)) && l("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && l("Resource_limit");
  for (const [s, r] of i)
    Et(s), r === null ? e || l("Invalid_request") : typeof r != "string" && typeof r != "number" && typeof r != "boolean" && l("Unsupported");
  return Object.fromEntries(i);
}
function De(t) {
  const e = k(t);
  (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
  for (const [n, i] of Object.entries(e))
    (n === "uuid" || n === "customUUID") && l("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && l("Invalid_request"), n === "keepUUID" && i && l("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function Le(t) {
  const e = k(t);
  let n = 0, i = 0;
  const s = (r) => {
    ++n > 32 && l("Resource_limit"), (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request");
    for (const a of Object.keys(r))
      (a === "uuid" || a === "customUUID") && l("Unsupported"), ["content", "properties", "children"].includes(a) || l("Invalid_request");
    typeof r.content != "string" && l("Invalid_request");
    const o = dt(
      "properties" in r ? r.properties : {}
    );
    return i += Object.keys(o).length, i > 32 && l("Resource_limit"), "children" in r && !Array.isArray(r.children) && l("Invalid_request"), {
      content: Q(r.content),
      properties: o,
      children: Array.isArray(r.children) ? r.children.map(s) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(s);
}
function re(t) {
  const e = k(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "properties")) && l("Invalid_request"), dt("properties" in e ? e.properties : {});
}
function Et(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && l("Invalid_request"), z(t) > 64 && l("Resource_limit"), t;
}
function Q(t) {
  return typeof t != "string" && l("Invalid_request"), k(t);
}
function Ge(t, e, n = !1) {
  if (t === void 0) return;
  const i = k(t);
  (!i || typeof i != "object" || Array.isArray(i)) && l("Invalid_request");
  for (const [s, r] of Object.entries(i))
    e.includes(s) || l("Invalid_request"), n && typeof r != "boolean" && l("Invalid_request"), (!n || r !== !1) && l("Unsupported");
}
function Fe(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || l("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > ie.length || e.some((n) => !ie.includes(n)) || new Set(e).size !== e.length) && l("Invalid_request"), G({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let pt = null, At = null, Ut = !1, it = !1;
const st = /* @__PURE__ */ new Set(), Xt = [], Pt = [];
let Dt = 0;
function Yt(t) {
  return st.add(t), Promise.prototype.then.call(
    t,
    () => st.delete(t),
    () => st.delete(t)
  ), t;
}
class He extends Promise {
  then(e, n) {
    return Yt(super.then(e, n));
  }
}
function d(t) {
  if (!pt) return Promise.reject(new F("Invalid_request"));
  const e = t(pt).catch((n) => {
    throw typeof n == "string" && Ue.has(n) ? new F(n) : n;
  });
  return Yt(e);
}
function Ye(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new F("Unsupported")) : Ut ? t === void 0 ? Promise.resolve() : Promise.reject(new F("Unsupported")) : new He(
    (e, n) => Xt.push({ callback: t, resolve: e, reject: n })
  );
}
function at(t, e) {
  const n = e.map((i) => {
    if (i instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(i, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && l("Invalid_request"), s.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(k(i));
  }).join(" ");
  Dt += z(n), (Dt > 8192 || Pt.length >= 32) && l("Resource_limit"), Pt.push({ level: t, text: n });
}
function oe(t, ...e) {
  (typeof t != "string" || !t.length) && l("Invalid_request");
  const n = k({ query: t, inputs: e });
  return d(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const ve = /* @__PURE__ */ new Map(), ae = /* @__PURE__ */ new Map();
function We(t) {
  return d(
    (e) => e.allocateCallback(
      (n, i) => yt(n, async () => (await t(i ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && l("Invalid_request"), e.slot));
}
function Ke(t, e, n) {
  n.set(t, e);
  let i = ae.get(t);
  return i || (i = We((s) => {
    const r = ve.get(t);
    if (r) return r(s);
  }), ae.set(t, i)), i;
}
function Wt(t) {
  for (const [e, n] of t) ve.set(e, n);
}
async function lt(t, e, n, i) {
  if (e > 64 && l("Resource_limit"), t !== null && typeof t == "object" && Kt.has(t))
    return lt(t.value, e, n, i);
  if (typeof t == "function")
    return { slot: await Ke(n.join("/"), t, i) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return z(t) > 65536 && l("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || l("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && l("Resource_limit");
    const s = [];
    for (let r = 0; r < t.length; r++)
      s.push(await lt(t[r], e + 1, [...n, String(r)], i));
    return s;
  }
  if (typeof t == "object") {
    const s = Object.getPrototypeOf(t);
    s !== Object.prototype && s !== null && l("Invalid_request");
    const r = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t))
      z(o) > 128 && l("Resource_limit"), r[o] = await lt(
        t[o],
        e + 1,
        [...n, o],
        i
      );
    return r;
  }
  l("Invalid_request");
}
const Lt = /* @__PURE__ */ new Map();
let Bt = !1;
function Ve() {
  if (Bt || Lt.size === 0) return;
  Bt = !0;
  const t = Promise.resolve().then(async () => {
    Bt = !1;
    for (const [e, n] of Lt)
      try {
        const i = /* @__PURE__ */ new Map(), s = await lt(await n(), 0, [e], i);
        await d((r) => r.setUiTree(e, s)), Wt(i);
      } catch (i) {
        if (i instanceof F && i.code === "Invalid_request")
          return;
        at("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  Yt(t);
}
const Kt = /* @__PURE__ */ new WeakSet();
function Ze(t) {
  let e = t;
  const n = {
    get value() {
      return e;
    },
    set value(i) {
      Object.is(i, e) || (e = i, Ve());
    }
  };
  return Kt.add(n), n;
}
function Qe(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && l("Invalid_request"), z(t) > 64 && l("Resource_limit"), t;
}
function B(t, e, n) {
  for (const i of Object.keys(t))
    e.includes(i) || l("Invalid_request");
  typeof n != "string" && l("Invalid_request");
}
function $(t, e) {
  return Object.freeze({ type: t, ...e });
}
const x = G({
  text(t) {
    return typeof t == "string" ? $("text", { content: t }) : (B(t, ["content", "size", "weight", "color", "mono", "align"], "text"), $("text", t));
  },
  button(t) {
    return B(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && l("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && l("Invalid_request"), $("button", t);
  },
  input(t) {
    return B(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && l("Invalid_request"), $("text-input", t);
  },
  checkbox(t) {
    return B(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && l("Invalid_request"), $("checkbox", t);
  },
  link(t) {
    return B(t, ["label", "url"], "link"), $("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? $("column", { children: t }) : (B(t, ["gap", "padding", "cross", "background", "children"], "column"), $("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? $("row", { children: t }) : (B(t, ["gap", "padding", "cross", "background", "children"], "row"), $("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return $("grid", { columns: 1, children: t });
    B(t, ["columns", "gap", "padding", "children"], "grid");
    const n = t.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Kt.has(n)) && l("Invalid_request"), $("grid", { ...t, children: e ?? t.children });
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
    return Array.isArray(t) ? $("canvas", { children: t }) : (B(t, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onViewport", "onMeasure"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function" || t.onMeasure !== void 0 && typeof t.onMeasure != "function" || t.panEnabled !== void 0 && typeof t.panEnabled != "boolean") && l("Invalid_request"), $("canvas", {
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
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return B(t, ["uuid", "editable"], "block"), $("block", t);
  }
});
function le(t, e, n) {
  if (!it) return Promise.reject(new F("Unsupported"));
  typeof n != "function" && l("Invalid_request");
  const i = k(e);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && l("Invalid_request"), t === "shortcut" && typeof i.binding != "string" && l("Invalid_request");
  const s = {
    kind: t,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (s.icon = i.icon), typeof i.binding == "string" && (s.binding = i.binding), d(
    (r) => r.registerChrome(
      k(s),
      (o) => yt(o, async () => (await n(), []))
    )
  );
}
function ce(t) {
  const e = k(t);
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
const ue = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, he = { settings: !1, theme: !1, graph: !1, key: !1 };
function St(t, e) {
  return typeof e != "function" && l("Invalid_request"), ue[t].push(e), he[t] ? Promise.resolve() : d(
    (n) => n.subscribeEvent(
      t,
      (i, s) => yt(i, async () => {
        const r = k(s);
        for (const o of ue[t]) await o(r);
        return [];
      })
    )
  ).then(() => {
    he[t] = !0;
  });
}
async function fe(t, e, n) {
  typeof n != "function" && l("Invalid_request");
  const i = k(e), s = ["key", "title", "width", "height"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((f) => !s.includes(f)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1)) && l("Invalid_request"), (z(i.key) > 64 || z(i.title) > 128) && l("Resource_limit");
  const r = i.key, o = { key: r, title: i.title, kind: t };
  typeof i.width == "number" && (o.width = i.width), typeof i.height == "number" && (o.height = i.height), await d((f) => f.registerSurface(o)), Lt.set(r, n);
  const a = /* @__PURE__ */ new Map(), u = await lt(await n(), 0, [r], a);
  await d((f) => f.setUiTree(r, u)), Wt(a);
}
const v = G({
  ready: Ye,
  get baseInfo() {
    return At || l("Invalid_request"), At;
  },
  Editor: G({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && l("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await d((n) => n.setBulletThreading(e));
    },
    insertBatchBlock(t, e, n = {}) {
      const i = S(t), s = Le(e), r = De(n);
      return d((o) => o.insertBatchBlock(i, s, r));
    },
    prependBlockInPage(t, e, n = {}) {
      const i = S(t), s = Q(e), r = re(n);
      return d(
        (o) => o.insertPageBlock(i, s, "prepend", r)
      );
    },
    appendBlockInPage(t, e, n = {}) {
      const i = S(t), s = Q(e), r = re(n);
      return d(
        (o) => o.insertPageBlock(i, s, "append", r)
      );
    },
    patchBlockProperties(t, e) {
      const n = S(t), i = dt(e, !0);
      return d((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const n = S(t), i = dt(e);
      return d((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(t, e, n = {}) {
      const i = S(t), s = Q(e), r = k(n);
      (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request");
      const { properties: o = {}, ...a } = r, u = dt(o), f = Ot(a);
      return d(
        (h) => h.createBlockWithProperties(i, s, f, u)
      );
    },
    getCurrentPageBlocksTree() {
      return d((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return d((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const n = S(t), i = Xe(e);
      return d((s) => s.getBlockProperty(n, i));
    },
    getPageProperties(t) {
      const e = S(t);
      return d((n) => n.getPageProperties(e));
    },
    getTodayPage() {
      return d((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && l("Unsupported"), d((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = S(t);
      return d((n) => n.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = S(t);
      return d((n) => n.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = S(t);
      return d((n) => n.removeBlock(e));
    },
    moveBlock(t, e, n = {}) {
      const i = S(t), s = S(e), r = k(n);
      return (!r || typeof r != "object" || Array.isArray(r) || Object.entries(r).some(
        ([o, a]) => !["before", "children"].includes(o) || typeof a != "boolean"
      ) || r.before && r.children) && l("Invalid_request"), d((o) => o.moveBlock(i, s, r));
    },
    createPage(t, e, n = {}) {
      const i = Q(t), s = k(n);
      if (i.trim() || l("Invalid_request"), e !== void 0) {
        const r = k(e);
        (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request"), Object.keys(r).length && l("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && l("Invalid_request");
      for (const [r, o] of Object.entries(s))
        r === "customUUID" ? (typeof o != "string" && l("Invalid_request"), Ot({ customUUID: o })) : r === "redirect" ? o !== !1 && l("Unsupported") : ["journal", "class", "schema"].includes(r) ? l("Unsupported") : l("Invalid_request");
      return d((r) => r.createPage(i, s));
    },
    renamePage(t, e) {
      const n = S(t), i = Q(e);
      return i.trim() || l("Invalid_request"), d((s) => s.renamePage(n, i));
    },
    deletePage(t) {
      const e = S(t);
      return d((n) => n.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = S(t);
      return d((n) => n.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = S(t);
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
      const n = se(e), i = S(t);
      return d(
        (s) => n ? s.getBlockTree(i) : s.getBlock(i)
      );
    },
    getPage(t, e) {
      se(e) && l("Unsupported");
      const n = S(t);
      return d((i) => i.getPage(n));
    },
    getBlockProperties(t) {
      const e = S(t);
      return d((n) => n.getBlockProperties(e));
    },
    insertBlock(t, e, n) {
      const i = S(t), s = Q(e), r = Ot(n);
      return d((o) => o.insertBlock(i, s, r));
    },
    updateBlock(t, e, n = {}) {
      const i = S(t), s = Q(e), r = k(n);
      (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request");
      for (const a of Object.keys(r))
        a === "schema" && l("Unsupported"), a !== "properties" && l("Invalid_request");
      const o = "properties" in r ? r.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && l("Invalid_request"), Object.keys(o).length > 32 && l("Resource_limit");
      for (const [a, u] of Object.entries(o))
        Et(a), u !== null && !["string", "number", "boolean"].includes(typeof u) && l("Unsupported");
      return d(
        (a) => a.updateBlock(
          i,
          s,
          o
        )
      );
    },
    upsertBlockProperty(t, e, n, i) {
      const s = S(t), r = Et(e), o = k(n);
      return o === null && l("Invalid_request"), typeof o != "string" && typeof o != "number" && typeof o != "boolean" && l("Unsupported"), Ge(i, ["reset", "entityId"], !0), d((a) => a.upsertBlockProperty(s, r, o));
    },
    removeBlockProperty(t, e) {
      const n = S(t), i = Et(e);
      return d((s) => s.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(t) {
      const e = S(t);
      return d((n) => n.getPageLinkedReferences(e));
    }
  }),
  DB: G({
    q: oe,
    datascriptQuery: oe
  }),
  state: Ze,
  ui: x,
  useSettingsSchema(t) {
    if (!it) return Promise.reject(new F("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && l("Invalid_request");
    const e = t.map((n) => {
      const i = k(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && l("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && l("Invalid_request"), i;
    });
    return d((n) => n.useSettingsSchema(e));
  },
  Settings: G({
    async all() {
      const t = await d((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && l("Invalid_request"), t;
    },
    async get(t) {
      const e = await d((i) => i.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
      const n = e;
      return Object.prototype.hasOwnProperty.call(n, t) ? n[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && l("Invalid_request");
      const n = k(e);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && l("Unsupported"), d((i) => i.updateSetting(t, n));
    }
  }),
  UI: G({
    registerPanel(t) {
      if (!it) return Promise.reject(new F("Unsupported"));
      const e = k(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && l("Invalid_request"), (z(e.key) > 64 || z(e.title) > 128) && l("Resource_limit");
      const n = { key: e.key, title: e.title };
      return d((i) => i.registerSurface(n));
    },
    async setTree(t, e) {
      const n = Qe(t), i = /* @__PURE__ */ new Map(), s = await lt(e, 0, [n], i);
      await d((r) => r.setUiTree(n, s)), Wt(i);
    },
    async panel(t, e) {
      return fe("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return fe("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && l("Invalid_request"), await d((n) => n.setSurfaceVisible(t, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(t) {
      return St("key", t);
    }
  }),
  App: G({
    navigate(t) {
      return d((e) => e.navigate(ce(t)));
    },
    openInSidebar(t) {
      return d((e) => e.openInSidebar(ce(t)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return le("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return le("shortcut", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return St("settings", t);
    },
    onThemeModeChanged(t) {
      return St("theme", t);
    },
    onGraphChanged(t) {
      return St("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const t = k(await d((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && l("Invalid_request"), t;
    }
  }),
  Commands: G({
    registerEditorCommand(t, e) {
      if (!it) return Promise.reject(new F("Unsupported"));
      typeof e != "function" && l("Invalid_request");
      const n = k(t);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((s) => {
        const r = s.codePointAt(0);
        return r < 32 || r >= 127 && r <= 159;
      })) && l("Invalid_request"), (z(n.key) > 64 || z(n.label) > 128) && l("Resource_limit");
      const i = { key: n.key, label: n.label };
      return d(
        (s) => s.registerEditorCommand(
          i,
          (r) => yt(r, async () => {
            const o = await e();
            return k(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: v });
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
  pt && l("Invalid_request"), pt = t;
  try {
    const n = await e();
    for (; st.size; ) await Promise.all([...st]);
    return n;
  } finally {
    try {
      for (; Pt.length; ) {
        const n = Pt.shift();
        await d((i) => i.log(n.level, n.text));
      }
      Dt = 0;
    } finally {
      pt = null;
    }
  }
}
async function Jn(t) {
  if (it && l("Invalid_request"), Ut) return [];
  it = !0;
  try {
    return await yt(t, async () => {
      At = Fe(await d((n) => n.getPluginInfo())), Ut = !0;
      const e = [];
      for (const n of Xt.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(At);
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
    for (const n of Xt.splice(0))
      n.reject(e);
    throw e;
  } finally {
    it = !1;
  }
}
function Je(t) {
  var e = 0, n = t.children, i = n && n.length;
  if (!i) e = 1;
  else for (; --i >= 0; ) e += n[i].value;
  t.value = e;
}
function tn() {
  return this.eachAfter(Je);
}
function en(t) {
  var e = this, n, i = [e], s, r, o;
  do
    for (n = i.reverse(), i = []; e = n.pop(); )
      if (t(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
        i.push(s[r]);
  while (i.length);
  return this;
}
function nn(t) {
  for (var e = this, n = [e], i, s; e = n.pop(); )
    if (t(e), i = e.children, i) for (s = i.length - 1; s >= 0; --s)
      n.push(i[s]);
  return this;
}
function sn(t) {
  for (var e = this, n = [e], i = [], s, r, o; e = n.pop(); )
    if (i.push(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
      n.push(s[r]);
  for (; e = i.pop(); )
    t(e);
  return this;
}
function rn(t) {
  return this.eachAfter(function(e) {
    for (var n = +t(e.data) || 0, i = e.children, s = i && i.length; --s >= 0; ) n += i[s].value;
    e.value = n;
  });
}
function on(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function an(t) {
  for (var e = this, n = ln(e, t), i = [e]; e !== n; )
    e = e.parent, i.push(e);
  for (var s = i.length; t !== n; )
    i.splice(s, 0, t), t = t.parent;
  return i;
}
function ln(t, e) {
  if (t === e) return t;
  var n = t.ancestors(), i = e.ancestors(), s = null;
  for (t = n.pop(), e = i.pop(); t === e; )
    s = t, t = n.pop(), e = i.pop();
  return s;
}
function cn() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function un() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function hn() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function fn() {
  var t = this, e = [];
  return t.each(function(n) {
    n !== t && e.push({ source: n.parent, target: n });
  }), e;
}
function Vt(t, e) {
  var n = new $t(t), i = +t.value && (n.value = t.value), s, r = [n], o, a, u, f;
  for (e == null && (e = dn); s = r.pop(); )
    if (i && (s.value = +s.data.value), (a = e(s.data)) && (f = a.length))
      for (s.children = new Array(f), u = f - 1; u >= 0; --u)
        r.push(o = s.children[u] = new $t(a[u])), o.parent = s, o.depth = s.depth + 1;
  return n.eachBefore(yn);
}
function _n() {
  return Vt(this).eachBefore(pn);
}
function dn(t) {
  return t.children;
}
function pn(t) {
  t.data = t.data.data;
}
function yn(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function $t(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
$t.prototype = Vt.prototype = {
  constructor: $t,
  count: tn,
  each: en,
  eachAfter: sn,
  eachBefore: nn,
  sum: rn,
  sort: on,
  path: an,
  ancestors: cn,
  descendants: un,
  leaves: hn,
  links: fn,
  copy: _n
};
const gn = "2.1.2", mn = {
  version: gn
}, { version: bn } = mn, xn = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function we(t) {
  const e = Object.assign({}, xn, t);
  function n(a) {
    const u = e[a];
    return typeof u == "function" ? u : () => u;
  }
  function i(a) {
    const u = o(r(), a, (f) => f.children);
    return u.update(), u.data;
  }
  function s() {
    const a = n("nodeSize"), u = n("spacing");
    return class ke extends Vt.prototype.constructor {
      constructor(h) {
        super(h);
      }
      copy() {
        const h = o(this.constructor, this, (y) => y.children);
        return h.each((y) => y.data = y.data.data), h;
      }
      get size() {
        return a(this);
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
          (h, y) => ke.maxExtents(h, y.extents),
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
    const a = s(), u = n("nodeSize"), f = n("spacing");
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
        return u(this.data);
      }
      spacing(h) {
        return f(this.data, h.data);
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
        return Ie(this), Se(this), this;
      }
    };
  }
  function o(a, u, f) {
    const h = (y, g) => {
      const w = new a(y);
      Object.assign(w, {
        parent: g,
        depth: g === null ? 0 : g.depth + 1,
        height: 0,
        length: 1
      });
      const C = f(y) || [];
      return w.children = C.length === 0 ? null : C.map((E) => h(E, w)), w.children && Object.assign(w, w.children.reduce(
        (E, R) => ({
          height: Math.max(E.height, R.height + 1),
          length: E.length + R.length
        }),
        w
      )), w;
    };
    return h(u, null);
  }
  return Object.assign(i, {
    nodeSize(a) {
      return arguments.length ? (e.nodeSize = a, i) : e.nodeSize;
    },
    spacing(a) {
      return arguments.length ? (e.spacing = a, i) : e.spacing;
    },
    children(a) {
      return arguments.length ? (e.children = a, i) : e.children;
    },
    hierarchy(a, u) {
      const f = typeof u > "u" ? e.children : u;
      return o(s(), a, f);
    },
    dump(a) {
      const u = n("nodeSize"), f = (h) => (y) => {
        const g = h + "  ", w = h + "    ", { x: C, y: E } = y, R = u(y), M = y.children || [], Y = M.length === 0 ? " " : `,${g}children: [${w}${M.map(f(w)).join(w)}${g}],${h}`;
        return `{ size: [${R.join(", ")}],${g}x: ${C}, y: ${E}${Y}},`;
      };
      return f(`
`)(a);
    }
  }), i;
}
we.version = bn;
const Ie = (t, e = 0) => (t.y = e, (t.children || []).reduce((n, i) => {
  const [s, r] = n;
  Ie(i, t.y + t.ySize);
  const o = (s === 0 ? i.lExt : i.rExt).bottom;
  s !== 0 && kn(t, s, r);
  const a = qn(o, s, r);
  return [s + 1, a];
}, [0, null]), vn(t), $n(t), t), Se = (t, e, n) => {
  typeof e > "u" && (e = -t.relX - t.prelim, n = 0);
  const i = e + t.relX;
  return t.relX = i + t.prelim - n, t.prelim = 0, t.x = n + t.relX, (t.children || []).forEach((s) => Se(s, i, t.x)), t;
}, vn = (t) => {
  (t.children || []).reduce((e, n) => {
    const [i, s] = e, r = i + n.shift, o = s + r + n.change;
    return n.relX += o, [r, o];
  }, [0, 0]);
}, kn = (t, e, n) => {
  const i = t.children[e - 1], s = t.children[e];
  let r = i, o = i.relX, a = s, u = s.relX, f = !0;
  for (; r && a; ) {
    r.bottom > n.lowY && (n = n.next);
    const h = o + r.prelim - (u + a.prelim) + r.xSize / 2 + a.xSize / 2 + r.spacing(a);
    (h > 0 || h < 0 && f) && (u += h, wn(s, h), In(t, e, n.index, h)), f = !1;
    const y = r.bottom, g = a.bottom;
    y <= g && (r = En(r), r && (o += r.relX)), y >= g && (a = Sn(a), a && (u += a.relX));
  }
  !r && a ? An(t, e, a, u) : r && !a && Pn(t, e, r, o);
}, wn = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, In = (t, e, n, i) => {
  const s = t.children[e], r = e - n;
  if (r > 1) {
    const o = i / r;
    t.children[n + 1].shift += o, s.shift -= o, s.change -= i - o;
  }
}, Sn = (t) => t.hasChildren ? t.firstChild : t.lThr, En = (t) => t.hasChildren ? t.lastChild : t.rThr, An = (t, e, n, i) => {
  const s = t.firstChild, r = s.lExt, o = t.children[e];
  r.lThr = n;
  const a = i - n.relX - s.lExtRelX;
  r.relX += a, r.prelim -= a, s.lExt = o.lExt, s.lExtRelX = o.lExtRelX;
}, Pn = (t, e, n, i) => {
  const s = t.children[e], r = s.rExt, o = t.children[e - 1];
  r.rThr = n;
  const a = i - n.relX - s.rExtRelX;
  r.relX += a, r.prelim -= a, s.rExt = o.rExt, s.rExtRelX = o.rExtRelX;
}, $n = (t) => {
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
}, qn = (t, e, n) => {
  for (; n !== null && t >= n.lowY; )
    n = n.next;
  return {
    lowY: t,
    index: e,
    next: n
  };
}, _t = Math.PI, Gt = 2 * _t, nt = 1e-6, Cn = Gt - nt;
function Ee(t) {
  this._ += t[0];
  for (let e = 1, n = t.length; e < n; ++e)
    this._ += arguments[e] + t[e];
}
function jn(t) {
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
function Ae(t, e, n, i) {
  return t === n && e === i;
}
function Mn(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return Ae;
  const n = 10 ** e, i = function(s) {
    return Math.round(s * n);
  };
  return function(s, r, o, a) {
    return i(s) === i(o) && i(r) === i(a);
  };
}
class Nn {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? Ee : jn(e), this._equal = e == null ? Ae : Mn(e);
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
    let o = this._x1, a = this._y1, u = i - e, f = s - n, h = o - e, y = a - n, g = h * h + y * y;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = n}`;
    else if (g > nt) if (!(Math.abs(y * u - f * h) > nt) || !r)
      this._append`L${this._x1 = e},${this._y1 = n}`;
    else {
      let w = i - o, C = s - a, E = u * u + f * f, R = w * w + C * C, M = Math.sqrt(E), Y = Math.sqrt(g), gt = r * Math.tan((_t - Math.acos((E + g - R) / (2 * M * Y))) / 2), W = gt / Y, ct = gt / M;
      Math.abs(W - 1) > nt && this._append`L${e + W * h},${n + W * y}`, this._append`A${r},${r},0,0,${+(y * w > h * C)},${this._x1 = e + ct * u},${this._y1 = n + ct * f}`;
    }
  }
  arc(e, n, i, s, r, o) {
    if (e = +e, n = +n, i = +i, o = !!o, i < 0) throw new Error(`negative radius: ${i}`);
    let a = i * Math.cos(s), u = i * Math.sin(s), f = e + a, h = n + u, y = 1 ^ o, g = o ? s - r : r - s;
    if (this._x1 === null ? this._append`M${f},${h}` : (Math.abs(this._x1 - f) > nt || Math.abs(this._y1 - h) > nt) && this._append`L${f},${h}`, !!i) {
      if (g < 0 && (g = g % Gt + Gt), g > Cn)
        this._append`A${i},${i},0,1,${y},${e - a},${n - u}A${i},${i},0,1,${y},${this._x1 = f},${this._y1 = h}`;
      else if (g > nt) {
        const w = e + i * Math.cos(r), C = n + i * Math.sin(r);
        if (g >= _t && this._equal(f, h, w, C)) {
          g /= 2;
          let E = s + g;
          this._append`A${i},${i},0,${+(g >= _t)},${y},${e + i * Math.cos(E)},${n + i * Math.sin(E)}`;
        }
        this._append`A${i},${i},0,${+(g >= _t)},${y},${this._x1 = w},${this._y1 = C}`;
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
function _e(t) {
  return function() {
    return t;
  };
}
const de = 1e-12;
function Tn(t) {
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
  }, () => new Nn(e);
}
var On = Array.prototype.slice;
function Bn(t) {
  return t[0];
}
function zn(t) {
  return t[1];
}
class Rn {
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
function Un(t) {
  return new Rn(t, !0);
}
function Xn(t) {
  return t.source;
}
function Dn(t) {
  return t.target;
}
function Ln(t) {
  let e = Xn, n = Dn, i = Bn, s = zn, r = null, o = null, a = Tn(u);
  function u() {
    let f;
    const h = On.call(arguments), y = e.apply(this, h), g = n.apply(this, h);
    if (r == null && (o = t(f = a())), o.lineStart(), h[0] = y, o.point(+i.apply(this, h), +s.apply(this, h)), h[0] = g, o.point(+i.apply(this, h), +s.apply(this, h)), o.lineEnd(), f) return o = null, f + "" || null;
  }
  return u.source = function(f) {
    return arguments.length ? (e = f, u) : e;
  }, u.target = function(f) {
    return arguments.length ? (n = f, u) : n;
  }, u.x = function(f) {
    return arguments.length ? (i = typeof f == "function" ? f : _e(+f), u) : i;
  }, u.y = function(f) {
    return arguments.length ? (s = typeof f == "function" ? f : _e(+f), u) : s;
  }, u.context = function(f) {
    return arguments.length ? (f == null ? r = o = null : o = t(r = f), u) : r;
  }, u;
}
function Gn() {
  return Ln(Un);
}
function qt() {
}
function pe(t, e, n) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + n) / 6
  );
}
function Zt(t) {
  this._context = t;
}
Zt.prototype = {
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
        pe(this, this._x1, this._y1);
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
        pe(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function Pe(t, e) {
  this._basis = new Zt(t), this._beta = e;
}
Pe.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var t = this._x, e = this._y, n = t.length - 1;
    if (n > 0)
      for (var i = t[0], s = e[0], r = t[n] - i, o = e[n] - s, a = -1, u; ++a <= n; )
        u = a / n, this._basis.point(
          this._beta * t[a] + (1 - this._beta) * (i + u * r),
          this._beta * e[a] + (1 - this._beta) * (s + u * o)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(t, e) {
    this._x.push(+t), this._y.push(+e);
  }
};
(function t(e) {
  function n(i) {
    return e === 1 ? new Zt(i) : new Pe(i, e);
  }
  return n.beta = function(i) {
    return t(+i);
  }, n;
})(0.85);
function Ct(t, e, n) {
  t._context.bezierCurveTo(
    t._x1 + t._k * (t._x2 - t._x0),
    t._y1 + t._k * (t._y2 - t._y0),
    t._x2 + t._k * (t._x1 - e),
    t._y2 + t._k * (t._y1 - n),
    t._x2,
    t._y2
  );
}
function Qt(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
Qt.prototype = {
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
        Ct(this, this._x1, this._y1);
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
        Ct(this, t, e);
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
  areaStart: qt,
  areaEnd: qt,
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
        Ct(this, t, e);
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
function te(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
te.prototype = {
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
        Ct(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new te(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function ee(t, e, n) {
  var i = t._x1, s = t._y1, r = t._x2, o = t._y2;
  if (t._l01_a > de) {
    var a = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, u = 3 * t._l01_a * (t._l01_a + t._l12_a);
    i = (i * a - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / u, s = (s * a - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / u;
  }
  if (t._l23_a > de) {
    var f = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, h = 3 * t._l23_a * (t._l23_a + t._l12_a);
    r = (r * f + t._x1 * t._l23_2a - e * t._l12_2a) / h, o = (o * f + t._y1 * t._l23_2a - n * t._l12_2a) / h;
  }
  t._context.bezierCurveTo(i, s, r, o, t._x2, t._y2);
}
function $e(t, e) {
  this._context = t, this._alpha = e;
}
$e.prototype = {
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
        ee(this, t, e);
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
  areaStart: qt,
  areaEnd: qt,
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
        ee(this, t, e);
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
function Ce(t, e) {
  this._context = t, this._alpha = e;
}
Ce.prototype = {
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
        ee(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Ce(i, e) : new te(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function ye(t) {
  return t < 0 ? -1 : 1;
}
function ge(t, e, n) {
  var i = t._x1 - t._x0, s = e - t._x1, r = (t._y1 - t._y0) / (i || s < 0 && -0), o = (n - t._y1) / (s || i < 0 && -0), a = (r * s + o * i) / (i + s);
  return (ye(r) + ye(o)) * Math.min(Math.abs(r), Math.abs(o), 0.5 * Math.abs(a)) || 0;
}
function me(t, e) {
  var n = t._x1 - t._x0;
  return n ? (3 * (t._y1 - t._y0) / n - e) / 2 : e;
}
function zt(t, e, n) {
  var i = t._x0, s = t._y0, r = t._x1, o = t._y1, a = (r - i) / 3;
  t._context.bezierCurveTo(i + a, s + a * e, r - a, o - a * n, r, o);
}
function Ft(t) {
  this._context = t;
}
Ft.prototype = {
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
        zt(this, this._t0, me(this, this._t0));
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
          this._point = 3, zt(this, me(this, n = ge(this, t, e)), n);
          break;
        default:
          zt(this, this._t0, n = ge(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = n;
    }
  }
};
Object.create(Ft.prototype).point = function(t, e) {
  Ft.prototype.point.call(this, e, t);
};
const be = [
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
], Fn = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function Hn(t) {
  const e = [...t.matchAll(Fn)];
  if (e.length === 0) return t;
  let n = t;
  for (const i of e)
    try {
      const s = await v.Editor.getBlock(i[1]), r = s?.content ? ne(s.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(r);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function ne(t) {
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
function Yn(t) {
  const e = t.content ?? "", n = t.properties;
  if (n) {
    for (const r of Object.keys(n))
      if (r.toLowerCase().indexOf("markmapdisplay") !== -1 && n[r] === "hidden")
        return !1;
  }
  if (e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const i = ne(e).replace(/^[#\s]+/, "").trim(), s = Array.isArray(t.children) && t.children.length > 0;
  return i.length > 0 || s;
}
async function Ht(t, e = "r") {
  if (!Yn(t)) return null;
  const n = await Hn(t.content ?? ""), i = ne(n).replace(/^[#\s]+/, "").trim(), s = t.collapsed === !0, r = [];
  if (!s && Array.isArray(t.children))
    for (let o = 0; o < t.children.length; o++) {
      const a = await Ht(t.children[o], `${e}.${o}`);
      a && r.push(a);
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
function Wn(t) {
  return { width: Math.min(320, Math.max(40, t.length * 7.5 + 16)), height: 28 };
}
function Kn(t, e, n) {
  const i = n[t];
  return i ? { width: i.width, height: i.height } : Wn(e);
}
function je(t, e, n, i) {
  const { width: s, height: r } = Kn(t.key, t.title, i);
  return {
    title: t.title,
    uuid: t.uuid,
    key: t.key,
    width: s,
    height: r,
    depth: e,
    branch: n,
    children: t.children.map(
      (o, a) => je(o, e + 1, e === 0 ? a : n, i)
    )
  };
}
const Rt = 12, xe = 60;
function Vn(t) {
  const e = we({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (a) => [a.data.height + Rt, a.data.width + xe],
    spacing: (a, u) => a.parent === u.parent ? 0 : xe / 2
  }), n = e.hierarchy(t);
  e(n);
  const i = [];
  let s = 1 / 0, r = -1 / 0, o = -1 / 0;
  return n.each((a) => {
    const u = a.y, f = a.x;
    i.push({ node: a.data, cx: u, cy: f }), s = Math.min(s, f - (a.data.height + Rt) / 2), r = Math.max(r, f + (a.data.height + Rt) / 2), o = Math.max(o, u + a.data.width);
  }), { nodes: i, width: o, height: r - s };
}
const Zn = Gn().x((t) => t[0]).y((t) => t[1]);
function Qn(t, e, n, i) {
  const s = String(Zn({ source: [t, e], target: [n, i] })), r = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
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
      default: "light-gray",
      title: "Mindmap background theme",
      description: "One of the 16 markmap background themes"
    }
  ]);
  const i = v.state("light-gray");
  v.Settings.get("markmapTheme").then((p) => {
    typeof p == "string" && ot.some((c) => c.key === p) && (i.value = p);
  });
  const s = {}, r = v.state(0), o = { offsetX: 0, offsetY: 0, scale: 1 }, a = v.state(0), u = v.state(null), f = ["#000000", "#ff0000", "#ff8c00", "#ffd700", "#00a000", "#0000cd", "#8b00ff", "#8b4513"], h = v.state(!1);
  let y = !0;
  try {
    x.canvas({ panEnabled: !0, children: [] });
  } catch {
    y = !1;
  }
  const g = v.state("draw"), w = v.state(0), C = v.state(2), E = v.state([]), R = [];
  let M = null, Y = 0;
  const gt = (p) => {
    M && (Y += 1, !(Y < 6) && (Y = 0, E.value = [...E.value]));
  };
  async function W() {
    e.value = !0;
    try {
      const p = await v.Editor.getCurrentBlock();
      if (p?.uuid) {
        const I = await v.Editor.getBlockTree(p.uuid), A = I ? await Ht(I) : null;
        t.value = A, e.value = !1;
        return;
      }
      const c = await v.Editor.getCurrentPageBlocksTree(), b = [];
      for (const I of c ?? []) {
        const A = await Ht(I);
        A && b.push(A);
      }
      if (b.length === 0)
        t.value = null;
      else if (b.length === 1)
        t.value = b[0];
      else {
        const I = await v.Editor.getCurrentPage();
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
      Mt();
    });
  };
  await v.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    ct
  ), await v.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    ct
  ), v.App.onGraphChanged(() => {
    W();
  });
  let mt = /* @__PURE__ */ new Map();
  const Me = (p) => {
    mt = /* @__PURE__ */ new Map();
    const c = (b, I) => {
      b.uuid && mt.set(b.uuid, { node: b, parent: I });
      for (const A of b.children) c(A, b);
    };
    c(p, null);
  }, bt = (p) => {
    o.scale = Math.min(4, Math.max(0.2, o.scale * p)), a.value += 1;
  }, Ne = 720, Te = 480;
  let jt = { width: 400, height: 200 };
  const Mt = () => {
    const p = Math.min(
      2,
      Math.max(0.2, Math.min(Ne / jt.width, Te / jt.height))
    );
    o.scale = p, o.offsetX = 8, o.offsetY = 8, a.value += 1;
  }, Oe = (p) => {
    const c = t.value;
    if (!c) return;
    const b = {}, I = (A, X) => {
      X >= p && A.uuid && A.children.length > 0 && (b[A.uuid] = !0);
      for (const K of A.children) I(K, X + 1);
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
        const A = I.parent.children, X = A.findIndex((V) => V.uuid === b), O = A[X + (p === "next" ? 1 : -1)];
        O?.uuid && (u.value = O.uuid);
      }
    }
  }, Be = (p) => {
    const c = p.points;
    if (c.length < 2) return [];
    const [b, I] = c[0], [A, X] = c[c.length - 1], K = (P, q) => [P - b, q - I];
    if (p.mode === "draw") {
      const P = [{ type: "move", x: 0, y: 0 }];
      for (let q = 1; q < c.length; q++) {
        const [H, T] = K(c[q][0], c[q][1]);
        P.push({ type: "line", x: H, y: T });
      }
      return P;
    }
    if (p.mode === "line" || p.mode === "arrow") {
      const [P, q] = K(A, X), H = [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: P, y: q }
      ];
      if (p.mode === "arrow") {
        const T = Math.hypot(P, q) || 1, ht = P / T, ft = q / T, kt = Math.min(14, T / 2) + p.width;
        for (const Tt of [1, -1]) {
          const rt = 30 * Math.PI / 180 * Tt, wt = ht * Math.cos(rt) - ft * Math.sin(rt), _ = ht * Math.sin(rt) + ft * Math.cos(rt);
          H.push({ type: "move", x: P, y: q }), H.push({ type: "line", x: P - wt * kt, y: q - _ * kt });
        }
      }
      return H;
    }
    const [O, V] = K(A, X);
    if (p.mode === "rectangle")
      return [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: O, y: 0 },
        { type: "line", x: O, y: V },
        { type: "line", x: 0, y: V },
        { type: "line", x: 0, y: 0 }
      ];
    const xt = [], Nt = O / 2, vt = V / 2, ut = Math.abs(O) / 2, tt = Math.abs(V) / 2, Z = 32;
    for (let P = 0; P <= Z; P++) {
      const q = P / Z * Math.PI * 2, H = Nt + ut * Math.cos(q), T = vt + tt * Math.sin(q);
      xt.push({ type: P === 0 ? "move" : "line", x: H, y: T });
    }
    return xt;
  }, ze = (p) => {
    if (!h.value) return;
    const c = p;
    !c || typeof c.x != "number" || typeof c.y != "number" || (c.type === "down" ? (M = {
      mode: g.value,
      color: f[w.value % f.length],
      width: C.value,
      points: [[c.x, c.y]]
    }, R.length = 0) : c.type === "move" && M ? (M.points.push([c.x, c.y]), gt()) : (c.type === "up" || c.type === "cancel") && M && (M.points.push([c.x, c.y]), E.value = [...E.value, M], M = null));
  };
  v.UI.onKey((p) => {
    const c = p.key;
    if ((p.ctrl || p.meta) && c === "p") {
      h.value = !h.value;
      return;
    }
    if (h.value && (p.ctrl || p.meta) && c === "z") {
      if (p.shift) {
        const b = R.pop();
        b && (E.value = [...E.value, b]);
      } else {
        const b = [...E.value], I = b.pop();
        I && (R.push(I), E.value = b);
      }
      return;
    }
    if (h.value && !p.ctrl && !p.meta) {
      if (c >= "1" && c <= "8" && c.length === 1) {
        w.value = Number(c) - 1;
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
        E.value = [], R.length = 0;
        return;
      }
      if (b[c]) {
        g.value = b[c];
        return;
      }
    }
    p.ctrl || p.meta || p.alt || (c === "q" ? v.UI.setPopupVisible("main", !1) : c === "r" || c === "`" ? W() : c === "-" ? bt(1 / 1.25) : c === "=" ? bt(1.25) : c === " " || c === "0" ? Mt() : c >= "1" && c <= "5" && c.length === 1 ? Oe(Number(c)) : c === "9" ? n.value = {} : c === "h" ? J("parent") : c === "l" ? J("child") : c === "j" ? J("next") : c === "k" || c === "p" ? J("prev") : c === "n" ? J("next") : c === "b" ? J("parent") : c === "," || c === "." ? u.value = null : c === "ArrowLeft" || c === "H" && p.shift ? (o.offsetX += 80, a.value += 1) : c === "ArrowRight" || c === "L" && p.shift ? (o.offsetX -= 80, a.value += 1) : c === "ArrowUp" || c === "K" && p.shift ? (o.offsetY += 80, a.value += 1) : (c === "ArrowDown" || c === "J" && p.shift) && (o.offsetY -= 80, a.value += 1));
  }), await v.UI.popup({ key: "main", title: "Markmap", width: 0.92, height: 0.9 }, () => {
    const p = t.value;
    if (!p)
      return x.column({ gap: 8, padding: 12 }, [
        x.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    Me(p), a.value;
    const c = ot.find((_) => _.key === i.value) ?? ot[0], b = n.value, I = /* @__PURE__ */ new Map(), A = (_) => {
      _.uuid && I.set(_.uuid, _.children.length);
      for (const m of _.children) A(m);
    };
    A(p);
    const X = (_) => ({
      ..._,
      children: _.uuid && b[_.uuid] ? [] : _.children.map(X)
    });
    r.value;
    const K = je(X(p), 0, 0, s), { nodes: O, width: V, height: xt } = Vn(K);
    jt = { width: Math.max(80, V), height: Math.max(60, xt) };
    const Nt = /* @__PURE__ */ new Map(), vt = /* @__PURE__ */ new Map();
    for (const _ of O) {
      Nt.set(_.node, _);
      for (const m of _.node.children)
        O.find((U) => U.node === m) && vt.set(m, _);
    }
    let ut = 1 / 0;
    for (const _ of O) ut = Math.min(ut, _.cy - _.node.height / 2);
    const tt = -ut + 8, Z = 8, P = u.value, q = /* @__PURE__ */ new Set();
    if (P) {
      const _ = mt.get(P);
      if (_) {
        const m = (j) => {
          j.uuid && q.add(j.uuid);
          for (const U of j.children) m(U);
        };
        m(_.node);
      }
    }
    const H = (_) => P ? ((j, U, N) => {
      const D = [1, 3, 5].map((L) => parseInt(j.slice(L, L + 2), 16)), et = [1, 3, 5].map((L) => parseInt(U.slice(L, L + 2), 16));
      return "#" + D.map((L, It) => Math.round(L + (et[It] - L) * N).toString(16).padStart(2, "0")).join("");
    })(_, c.bg, 0.75) : _, T = [];
    for (const _ of O) {
      const m = be[_.node.branch % be.length];
      _.cx + Z, _.cy + tt;
      const j = vt.get(_.node);
      if (j) {
        const N = j.cx + Z + j.node.width, D = j.cy + tt, et = _.cx + Z, L = _.cy + tt, It = Qn(N, D, et, L);
        if (It.length > 0) {
          const Re = !P || (_.node.uuid ? q.has(_.node.uuid) : !0);
          T.push(
            x.path({
              key: `edge-${_.cx}-${_.cy}`,
              x: N,
              y: D,
              commands: It,
              stroke: Re ? m : H(m),
              strokeWidth: 1.5
            })
          );
        }
      }
      if (T.push(
        x.positioned({
          key: `node-${_.node.key}`,
          x: _.cx + Z,
          y: _.cy + tt - _.node.height / 2,
          measure: !0,
          child: x.button({
            label: _.node.title,
            variant: "ghost",
            onPress: () => {
              _.node.uuid && v.App.navigate({ kind: "block", uuid: _.node.uuid });
            }
          })
        })
      ), (_.node.uuid && I.get(_.node.uuid) || 0) > 0 && _.node.uuid) {
        const N = _.node.uuid, D = b[N] === !0;
        T.push(
          x.positioned({
            key: `toggle-${N}`,
            x: _.cx + Z + _.node.width + 2,
            y: _.cy + tt - 9,
            child: x.button({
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
    const ht = E.value, ft = M ? [...ht, M] : ht;
    for (let _ = 0; _ < ft.length; _++) {
      const m = ft[_], j = Be(m);
      j.length === 0 || m.points.length === 0 || T.push(
        x.path({
          key: `pen-${_}-${m.points.length}`,
          x: m.points[0][0],
          y: m.points[0][1],
          commands: j,
          stroke: m.color,
          strokeWidth: m.width
        })
      );
    }
    const kt = ot.map(
      (_) => x.button({
        label: "",
        variant: "ghost",
        children: [x.text({ content: "●", color: _.bg, size: 14 })],
        onPress: () => {
          i.value = _.key, v.Settings.set("markmapTheme", _.key);
        }
      })
    ), Tt = x.column({ gap: 0, padding: 2, background: c.bg }, [
      ...kt,
      x.button({
        label: "",
        variant: "ghost",
        children: [x.text({ content: "🎲", color: c.fg, size: 12 })],
        onPress: () => {
          const _ = ot[Math.floor(Math.random() * ot.length)];
          i.value = _.key, v.Settings.set("markmapTheme", _.key);
        }
      })
    ]), rt = x.row({ gap: 2, padding: 4, background: c.bg }, [
      x.button({
        label: "",
        variant: "ghost",
        children: [x.text({ content: "−", color: c.fg, size: 14 })],
        onPress: () => bt(1 / 1.25)
      }),
      x.button({
        label: "",
        variant: "ghost",
        children: [x.text({ content: "+", color: c.fg, size: 14 })],
        onPress: () => bt(1.25)
      }),
      x.button({
        label: "",
        variant: "ghost",
        children: [x.text({ content: "⤢", color: c.fg, size: 14 })],
        onPress: () => Mt()
      }),
      x.button({
        label: "",
        variant: "ghost",
        children: [x.text({ content: "✏", color: h.value ? "#d62728" : c.fg, size: 14 })],
        onPress: () => {
          h.value = !h.value;
        }
      }),
      ...h.value ? f.map(
        (_, m) => x.button({
          label: "",
          variant: "ghost",
          children: [x.text({
            content: "●",
            color: _,
            size: m === w.value ? 16 : 11
          })],
          onPress: () => {
            w.value = m;
          }
        })
      ) : []
    ]), wt = {
      children: T,
      background: c.bg,
      offsetX: o.offsetX,
      offsetY: o.offsetY,
      scale: o.scale,
      onPointer: ze,
      onMeasure: (_) => {
        const m = _;
        if (!m || typeof m != "object" || !m.measurements) return;
        let j = !1;
        for (const U of Object.keys(m.measurements)) {
          const N = m.measurements[U];
          if (!N || typeof N.width != "number") continue;
          const D = U.startsWith("node-") ? U.slice(5) : U, et = s[D];
          (!et || Math.abs(et.width - N.width) > 0.5 || Math.abs(et.height - N.height) > 0.5) && (s[D] = { width: N.width, height: N.height }, j = !0);
        }
        j && (r.value += 1);
      },
      onViewport: (_) => {
        const m = _;
        m && typeof m.offsetX == "number" && (o.offsetX = m.offsetX, o.offsetY = m.offsetY ?? o.offsetY, o.scale = m.scale ?? o.scale);
      }
    };
    return y && (wt.panEnabled = !h.value), x.row({ background: c.bg }, [
      Tt,
      x.column({ background: c.bg }, [
        rt,
        x.scroll(x.canvas(wt))
      ])
    ]);
  }), await W();
});
export {
  Jn as run
};
