const ee = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class X extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const Be = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function a(t) {
  throw new X(t);
}
function O(t) {
  let e = 0;
  for (const n of t) {
    const i = n.codePointAt(0);
    i >= 55296 && i <= 57343 && a("Invalid_request"), e += i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
  }
  return e;
}
function v(t) {
  let e = 0, n = 0;
  const i = /* @__PURE__ */ new Set();
  function s(o) {
    const l = O(o);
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
        return o.length > 4096 && a("Resource_limit"), Object.keys(h).length !== o.length + 1 && a("Invalid_request"), Array.from({ length: o.length }, (g, b) => {
          const E = h[String(b)];
          return (!E || !("value" in E)) && a("Invalid_request"), r(E.value, l + 1);
        });
      const y = /* @__PURE__ */ Object.create(null);
      for (const g of Object.keys(h)) {
        const b = h[g];
        "value" in b || a("Invalid_request"), y[s(g)] = r(b.value, l + 1);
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
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && a("Invalid_request"), t;
  if (typeof t == "string")
    return v(t), t.length || a("Invalid_request"), t;
  const e = v(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && a("Invalid_request"), { uuid: e.uuid };
}
function ne(t) {
  if (t === void 0) return !1;
  const e = v(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && a("Invalid_request"), e.includeChildren === !0;
}
function ze(t) {
  typeof t != "string" && a("Invalid_request"), v(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || a("Invalid_request"), e;
}
function U(t) {
  return new Proxy(Object.freeze(t), {
    get(e, n, i) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(e, n) && a("Unsupported"), Reflect.get(e, n, i);
    }
  });
}
function Nt(t) {
  const e = v(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
  for (const [n, i] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(n) && a("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && a("Invalid_request") : (!["before", "sibling", "start", "end"].includes(n) || typeof i != "boolean") && a("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && a("Invalid_request"), e;
}
function _t(t, e = !1) {
  const n = v(t);
  (!n || typeof n != "object" || Array.isArray(n)) && a("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && a("Resource_limit");
  for (const [s, r] of i)
    wt(s), r === null ? e || a("Invalid_request") : typeof r != "string" && typeof r != "number" && typeof r != "boolean" && a("Unsupported");
  return Object.fromEntries(i);
}
function Re(t) {
  const e = v(t);
  (!e || typeof e != "object" || Array.isArray(e)) && a("Invalid_request");
  for (const [n, i] of Object.entries(e))
    (n === "uuid" || n === "customUUID") && a("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && a("Invalid_request"), n === "keepUUID" && i && a("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function Ue(t) {
  const e = v(t);
  let n = 0, i = 0;
  const s = (r) => {
    ++n > 32 && a("Resource_limit"), (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
    for (const l of Object.keys(r))
      (l === "uuid" || l === "customUUID") && a("Unsupported"), ["content", "properties", "children"].includes(l) || a("Invalid_request");
    typeof r.content != "string" && a("Invalid_request");
    const o = _t(
      "properties" in r ? r.properties : {}
    );
    return i += Object.keys(o).length, i > 32 && a("Resource_limit"), "children" in r && !Array.isArray(r.children) && a("Invalid_request"), {
      content: V(r.content),
      properties: o,
      children: Array.isArray(r.children) ? r.children.map(s) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(s);
}
function ie(t) {
  const e = v(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "properties")) && a("Invalid_request"), _t("properties" in e ? e.properties : {});
}
function wt(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && a("Invalid_request"), O(t) > 64 && a("Resource_limit"), t;
}
function V(t) {
  return typeof t != "string" && a("Invalid_request"), v(t);
}
function Xe(t, e, n = !1) {
  if (t === void 0) return;
  const i = v(t);
  (!i || typeof i != "object" || Array.isArray(i)) && a("Invalid_request");
  for (const [s, r] of Object.entries(i))
    e.includes(s) || a("Invalid_request"), n && typeof r != "boolean" && a("Invalid_request"), (!n || r !== !1) && a("Unsupported");
}
function De(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || a("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > ee.length || e.some((n) => !ee.includes(n)) || new Set(e).size !== e.length) && a("Invalid_request"), U({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let dt = null, It = null, zt = !1, nt = !1;
const it = /* @__PURE__ */ new Set(), Rt = [], St = [];
let Ut = 0;
function Ft(t) {
  return it.add(t), Promise.prototype.then.call(
    t,
    () => it.delete(t),
    () => it.delete(t)
  ), t;
}
class Le extends Promise {
  then(e, n) {
    return Ft(super.then(e, n));
  }
}
function d(t) {
  if (!dt) return Promise.reject(new X("Invalid_request"));
  const e = t(dt).catch((n) => {
    throw typeof n == "string" && Be.has(n) ? new X(n) : n;
  });
  return Ft(e);
}
function Ge(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new X("Unsupported")) : zt ? t === void 0 ? Promise.resolve() : Promise.reject(new X("Unsupported")) : new Le(
    (e, n) => Rt.push({ callback: t, resolve: e, reject: n })
  );
}
function ot(t, e) {
  const n = e.map((i) => {
    if (i instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(i, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && a("Invalid_request"), s.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(v(i));
  }).join(" ");
  Ut += O(n), (Ut > 8192 || St.length >= 32) && a("Resource_limit"), St.push({ level: t, text: n });
}
function se(t, ...e) {
  (typeof t != "string" || !t.length) && a("Invalid_request");
  const n = v({ query: t, inputs: e });
  return d(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const me = /* @__PURE__ */ new Map(), re = /* @__PURE__ */ new Map();
function Fe(t) {
  return d(
    (e) => e.allocateCallback(
      (n, i) => pt(n, async () => (await t(i ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && a("Invalid_request"), e.slot));
}
function He(t, e, n) {
  n.set(t, e);
  let i = re.get(t);
  return i || (i = Fe((s) => {
    const r = me.get(t);
    if (r) return r(s);
  }), re.set(t, i)), i;
}
function Ht(t) {
  for (const [e, n] of t) me.set(e, n);
}
async function at(t, e, n, i) {
  if (e > 64 && a("Resource_limit"), t !== null && typeof t == "object" && Yt.has(t))
    return at(t.value, e, n, i);
  if (typeof t == "function")
    return { slot: await He(n.join("/"), t, i) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return O(t) > 65536 && a("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || a("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && a("Resource_limit");
    const s = [];
    for (let r = 0; r < t.length; r++)
      s.push(await at(t[r], e + 1, [...n, String(r)], i));
    return s;
  }
  if (typeof t == "object") {
    const s = Object.getPrototypeOf(t);
    s !== Object.prototype && s !== null && a("Invalid_request");
    const r = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t))
      O(o) > 128 && a("Resource_limit"), r[o] = await at(
        t[o],
        e + 1,
        [...n, o],
        i
      );
    return r;
  }
  a("Invalid_request");
}
const Xt = /* @__PURE__ */ new Map();
let Tt = !1;
function Ye() {
  if (Tt || Xt.size === 0) return;
  Tt = !0;
  const t = Promise.resolve().then(async () => {
    Tt = !1;
    for (const [e, n] of Xt)
      try {
        const i = /* @__PURE__ */ new Map(), s = await at(await n(), 0, [e], i);
        await d((r) => r.setUiTree(e, s)), Ht(i);
      } catch (i) {
        if (i instanceof X && i.code === "Invalid_request")
          return;
        ot("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  Ft(t);
}
const Yt = /* @__PURE__ */ new WeakSet();
function We(t) {
  let e = t;
  const n = {
    get value() {
      return e;
    },
    set value(i) {
      Object.is(i, e) || (e = i, Ye());
    }
  };
  return Yt.add(n), n;
}
function Ve(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && a("Invalid_request"), O(t) > 64 && a("Resource_limit"), t;
}
function T(t, e, n) {
  for (const i of Object.keys(t))
    e.includes(i) || a("Invalid_request");
  typeof n != "string" && a("Invalid_request");
}
function C(t, e) {
  return Object.freeze({ type: t, ...e });
}
const k = U({
  text(t) {
    return typeof t == "string" ? C("text", { content: t }) : (T(t, ["content", "size", "weight", "color", "mono", "align"], "text"), C("text", t));
  },
  button(t) {
    return T(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && a("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && a("Invalid_request"), C("button", t);
  },
  input(t) {
    return T(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && a("Invalid_request"), C("text-input", t);
  },
  checkbox(t) {
    return T(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && a("Invalid_request"), C("checkbox", t);
  },
  link(t) {
    return T(t, ["label", "url"], "link"), C("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? C("column", { children: t }) : (T(t, ["gap", "padding", "cross", "background", "children"], "column"), C("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? C("row", { children: t }) : (T(t, ["gap", "padding", "cross", "background", "children"], "row"), C("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return C("grid", { columns: 1, children: t });
    T(t, ["columns", "gap", "padding", "children"], "grid");
    const n = t.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Yt.has(n)) && a("Invalid_request"), C("grid", { ...t, children: e ?? t.children });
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
    return Array.isArray(t) ? C("canvas", { children: t }) : (T(t, ["children", "background", "offsetX", "offsetY", "scale", "onPointer", "onViewport"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function") && a("Invalid_request"), C("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return T(t, ["key", "x", "y", "child"], "positioned"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return T(
      t,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...t });
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return T(t, ["uuid", "editable"], "block"), C("block", t);
  }
});
function oe(t, e, n) {
  if (!nt) return Promise.reject(new X("Unsupported"));
  typeof n != "function" && a("Invalid_request");
  const i = v(e);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && a("Invalid_request"), t === "shortcut" && typeof i.binding != "string" && a("Invalid_request");
  const s = {
    kind: t,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (s.icon = i.icon), typeof i.binding == "string" && (s.binding = i.binding), d(
    (r) => r.registerChrome(
      v(s),
      (o) => pt(o, async () => (await n(), []))
    )
  );
}
function ae(t) {
  const e = v(t);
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
const le = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, ce = { settings: !1, theme: !1, graph: !1, key: !1 };
function kt(t, e) {
  return typeof e != "function" && a("Invalid_request"), le[t].push(e), ce[t] ? Promise.resolve() : d(
    (n) => n.subscribeEvent(
      t,
      (i, s) => pt(i, async () => {
        const r = v(s);
        for (const o of le[t]) await o(r);
        return [];
      })
    )
  ).then(() => {
    ce[t] = !0;
  });
}
async function ue(t, e, n) {
  typeof n != "function" && a("Invalid_request");
  const i = v(e);
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).length !== 2 || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length) && a("Invalid_request"), (O(i.key) > 64 || O(i.title) > 128) && a("Resource_limit");
  const s = i.key, r = { key: s, title: i.title, kind: t };
  await d((u) => u.registerSurface(r)), Xt.set(s, n);
  const o = /* @__PURE__ */ new Map(), l = await at(await n(), 0, [s], o);
  await d((u) => u.setUiTree(s, l)), Ht(o);
}
const w = U({
  ready: Ge,
  get baseInfo() {
    return It || a("Invalid_request"), It;
  },
  Editor: U({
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
      const i = S(t), s = Ue(e), r = Re(n);
      return d((o) => o.insertBatchBlock(i, s, r));
    },
    prependBlockInPage(t, e, n = {}) {
      const i = S(t), s = V(e), r = ie(n);
      return d(
        (o) => o.insertPageBlock(i, s, "prepend", r)
      );
    },
    appendBlockInPage(t, e, n = {}) {
      const i = S(t), s = V(e), r = ie(n);
      return d(
        (o) => o.insertPageBlock(i, s, "append", r)
      );
    },
    patchBlockProperties(t, e) {
      const n = S(t), i = _t(e, !0);
      return d((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const n = S(t), i = _t(e);
      return d((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(t, e, n = {}) {
      const i = S(t), s = V(e), r = v(n);
      (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
      const { properties: o = {}, ...l } = r, u = _t(o), _ = Nt(l);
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
      const n = S(t), i = ze(e);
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
      return t.length !== 0 && a("Unsupported"), d((e) => e.getAllPages());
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
      const i = S(t), s = S(e), r = v(n);
      return (!r || typeof r != "object" || Array.isArray(r) || Object.entries(r).some(
        ([o, l]) => !["before", "children"].includes(o) || typeof l != "boolean"
      ) || r.before && r.children) && a("Invalid_request"), d((o) => o.moveBlock(i, s, r));
    },
    createPage(t, e, n = {}) {
      const i = V(t), s = v(n);
      if (i.trim() || a("Invalid_request"), e !== void 0) {
        const r = v(e);
        (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request"), Object.keys(r).length && a("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && a("Invalid_request");
      for (const [r, o] of Object.entries(s))
        r === "customUUID" ? (typeof o != "string" && a("Invalid_request"), Nt({ customUUID: o })) : r === "redirect" ? o !== !1 && a("Unsupported") : ["journal", "class", "schema"].includes(r) ? a("Unsupported") : a("Invalid_request");
      return d((r) => r.createPage(i, s));
    },
    renamePage(t, e) {
      const n = S(t), i = V(e);
      return i.trim() || a("Invalid_request"), d((s) => s.renamePage(n, i));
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
      const n = ne(e), i = S(t);
      return d(
        (s) => n ? s.getBlockTree(i) : s.getBlock(i)
      );
    },
    getPage(t, e) {
      ne(e) && a("Unsupported");
      const n = S(t);
      return d((i) => i.getPage(n));
    },
    getBlockProperties(t) {
      const e = S(t);
      return d((n) => n.getBlockProperties(e));
    },
    insertBlock(t, e, n) {
      const i = S(t), s = V(e), r = Nt(n);
      return d((o) => o.insertBlock(i, s, r));
    },
    updateBlock(t, e, n = {}) {
      const i = S(t), s = V(e), r = v(n);
      (!r || typeof r != "object" || Array.isArray(r)) && a("Invalid_request");
      for (const l of Object.keys(r))
        l === "schema" && a("Unsupported"), l !== "properties" && a("Invalid_request");
      const o = "properties" in r ? r.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && a("Invalid_request"), Object.keys(o).length > 32 && a("Resource_limit");
      for (const [l, u] of Object.entries(o))
        wt(l), u !== null && !["string", "number", "boolean"].includes(typeof u) && a("Unsupported");
      return d(
        (l) => l.updateBlock(
          i,
          s,
          o
        )
      );
    },
    upsertBlockProperty(t, e, n, i) {
      const s = S(t), r = wt(e), o = v(n);
      return o === null && a("Invalid_request"), typeof o != "string" && typeof o != "number" && typeof o != "boolean" && a("Unsupported"), Xe(i, ["reset", "entityId"], !0), d((l) => l.upsertBlockProperty(s, r, o));
    },
    removeBlockProperty(t, e) {
      const n = S(t), i = wt(e);
      return d((s) => s.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(t) {
      const e = S(t);
      return d((n) => n.getPageLinkedReferences(e));
    }
  }),
  DB: U({
    q: se,
    datascriptQuery: se
  }),
  state: We,
  ui: k,
  useSettingsSchema(t) {
    if (!nt) return Promise.reject(new X("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && a("Invalid_request");
    const e = t.map((n) => {
      const i = v(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && a("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && a("Invalid_request"), i;
    });
    return d((n) => n.useSettingsSchema(e));
  },
  Settings: U({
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
      const n = v(e);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && a("Unsupported"), d((i) => i.updateSetting(t, n));
    }
  }),
  UI: U({
    registerPanel(t) {
      if (!nt) return Promise.reject(new X("Unsupported"));
      const e = v(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && a("Invalid_request"), (O(e.key) > 64 || O(e.title) > 128) && a("Resource_limit");
      const n = { key: e.key, title: e.title };
      return d((i) => i.registerSurface(n));
    },
    async setTree(t, e) {
      const n = Ve(t), i = /* @__PURE__ */ new Map(), s = await at(e, 0, [n], i);
      await d((r) => r.setUiTree(n, s)), Ht(i);
    },
    async panel(t, e) {
      return ue("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return ue("popup", t, e);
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
      return kt("key", t);
    }
  }),
  App: U({
    navigate(t) {
      return d((e) => e.navigate(ae(t)));
    },
    openInSidebar(t) {
      return d((e) => e.openInSidebar(ae(t)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return oe("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return oe("shortcut", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return kt("settings", t);
    },
    onThemeModeChanged(t) {
      return kt("theme", t);
    },
    onGraphChanged(t) {
      return kt("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const t = v(await d((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && a("Invalid_request"), t;
    }
  }),
  Commands: U({
    registerEditorCommand(t, e) {
      if (!nt) return Promise.reject(new X("Unsupported"));
      typeof e != "function" && a("Invalid_request");
      const n = v(t);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((s) => {
        const r = s.codePointAt(0);
        return r < 32 || r >= 127 && r <= 159;
      })) && a("Invalid_request"), (O(n.key) > 64 || O(n.label) > 128) && a("Resource_limit");
      const i = { key: n.key, label: n.label };
      return d(
        (s) => s.registerEditorCommand(
          i,
          (r) => pt(r, async () => {
            const o = await e();
            return v(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: w });
Object.defineProperty(globalThis, "console", {
  value: U({
    log: (...t) => ot("info", t),
    info: (...t) => ot("info", t),
    warn: (...t) => ot("warn", t),
    error: (...t) => ot("error", t),
    debug: (...t) => ot("debug", t)
  })
});
async function pt(t, e) {
  dt && a("Invalid_request"), dt = t;
  try {
    const n = await e();
    for (; it.size; ) await Promise.all([...it]);
    return n;
  } finally {
    try {
      for (; St.length; ) {
        const n = St.shift();
        await d((i) => i.log(n.level, n.text));
      }
      Ut = 0;
    } finally {
      dt = null;
    }
  }
}
async function Vn(t) {
  if (nt && a("Invalid_request"), zt) return [];
  nt = !0;
  try {
    return await pt(t, async () => {
      It = De(await d((n) => n.getPluginInfo())), zt = !0;
      const e = [];
      for (const n of Rt.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(It);
            return n.resolve(), i;
          }).then(
            () => n.resolve(),
            (i) => {
              throw n.reject(i), i;
            }
          )
        );
      for (await Promise.all(e); it.size; ) await Promise.all([...it]);
      return [];
    });
  } catch (e) {
    for (const n of Rt.splice(0))
      n.reject(e);
    throw e;
  } finally {
    nt = !1;
  }
}
function Ze(t) {
  var e = 0, n = t.children, i = n && n.length;
  if (!i) e = 1;
  else for (; --i >= 0; ) e += n[i].value;
  t.value = e;
}
function Ke() {
  return this.eachAfter(Ze);
}
function Qe(t) {
  var e = this, n, i = [e], s, r, o;
  do
    for (n = i.reverse(), i = []; e = n.pop(); )
      if (t(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
        i.push(s[r]);
  while (i.length);
  return this;
}
function Je(t) {
  for (var e = this, n = [e], i, s; e = n.pop(); )
    if (t(e), i = e.children, i) for (s = i.length - 1; s >= 0; --s)
      n.push(i[s]);
  return this;
}
function tn(t) {
  for (var e = this, n = [e], i = [], s, r, o; e = n.pop(); )
    if (i.push(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
      n.push(s[r]);
  for (; e = i.pop(); )
    t(e);
  return this;
}
function en(t) {
  return this.eachAfter(function(e) {
    for (var n = +t(e.data) || 0, i = e.children, s = i && i.length; --s >= 0; ) n += i[s].value;
    e.value = n;
  });
}
function nn(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function sn(t) {
  for (var e = this, n = rn(e, t), i = [e]; e !== n; )
    e = e.parent, i.push(e);
  for (var s = i.length; t !== n; )
    i.splice(s, 0, t), t = t.parent;
  return i;
}
function rn(t, e) {
  if (t === e) return t;
  var n = t.ancestors(), i = e.ancestors(), s = null;
  for (t = n.pop(), e = i.pop(); t === e; )
    s = t, t = n.pop(), e = i.pop();
  return s;
}
function on() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function an() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function ln() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function cn() {
  var t = this, e = [];
  return t.each(function(n) {
    n !== t && e.push({ source: n.parent, target: n });
  }), e;
}
function Wt(t, e) {
  var n = new At(t), i = +t.value && (n.value = t.value), s, r = [n], o, l, u, _;
  for (e == null && (e = hn); s = r.pop(); )
    if (i && (s.value = +s.data.value), (l = e(s.data)) && (_ = l.length))
      for (s.children = new Array(_), u = _ - 1; u >= 0; --u)
        r.push(o = s.children[u] = new At(l[u])), o.parent = s, o.depth = s.depth + 1;
  return n.eachBefore(_n);
}
function un() {
  return Wt(this).eachBefore(fn);
}
function hn(t) {
  return t.children;
}
function fn(t) {
  t.data = t.data.data;
}
function _n(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function At(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
At.prototype = Wt.prototype = {
  constructor: At,
  count: Ke,
  each: Qe,
  eachAfter: tn,
  eachBefore: Je,
  sum: en,
  sort: nn,
  path: sn,
  ancestors: on,
  descendants: an,
  leaves: ln,
  links: cn,
  copy: un
};
const dn = "2.1.2", pn = {
  version: dn
}, { version: yn } = pn, gn = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function ve(t) {
  const e = Object.assign({}, gn, t);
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
    return class xe extends Wt.prototype.constructor {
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
          (h, y) => xe.maxExtents(h, y.extents),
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
        return ke(this), we(this), this;
      }
    };
  }
  function o(l, u, _) {
    const h = (y, g) => {
      const b = new l(y);
      Object.assign(b, {
        parent: g,
        depth: g === null ? 0 : g.depth + 1,
        height: 0,
        length: 1
      });
      const E = _(y) || [];
      return b.children = E.length === 0 ? null : E.map((A) => h(A, b)), b.children && Object.assign(b, b.children.reduce(
        (A, B) => ({
          height: Math.max(A.height, B.height + 1),
          length: A.length + B.length
        }),
        b
      )), b;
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
        const g = h + "  ", b = h + "    ", { x: E, y: A } = y, B = u(y), Z = y.children || [], D = Z.length === 0 ? " " : `,${g}children: [${b}${Z.map(_(b)).join(b)}${g}],${h}`;
        return `{ size: [${B.join(", ")}],${g}x: ${E}, y: ${A}${D}},`;
      };
      return _(`
`)(l);
    }
  }), i;
}
ve.version = yn;
const ke = (t, e = 0) => (t.y = e, (t.children || []).reduce((n, i) => {
  const [s, r] = n;
  ke(i, t.y + t.ySize);
  const o = (s === 0 ? i.lExt : i.rExt).bottom;
  s !== 0 && mn(t, s, r);
  const l = En(o, s, r);
  return [s + 1, l];
}, [0, null]), bn(t), An(t), t), we = (t, e, n) => {
  typeof e > "u" && (e = -t.relX - t.prelim, n = 0);
  const i = e + t.relX;
  return t.relX = i + t.prelim - n, t.prelim = 0, t.x = n + t.relX, (t.children || []).forEach((s) => we(s, i, t.x)), t;
}, bn = (t) => {
  (t.children || []).reduce((e, n) => {
    const [i, s] = e, r = i + n.shift, o = s + r + n.change;
    return n.relX += o, [r, o];
  }, [0, 0]);
}, mn = (t, e, n) => {
  const i = t.children[e - 1], s = t.children[e];
  let r = i, o = i.relX, l = s, u = s.relX, _ = !0;
  for (; r && l; ) {
    r.bottom > n.lowY && (n = n.next);
    const h = o + r.prelim - (u + l.prelim) + r.xSize / 2 + l.xSize / 2 + r.spacing(l);
    (h > 0 || h < 0 && _) && (u += h, xn(s, h), vn(t, e, n.index, h)), _ = !1;
    const y = r.bottom, g = l.bottom;
    y <= g && (r = wn(r), r && (o += r.relX)), y >= g && (l = kn(l), l && (u += l.relX));
  }
  !r && l ? In(t, e, l, u) : r && !l && Sn(t, e, r, o);
}, xn = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, vn = (t, e, n, i) => {
  const s = t.children[e], r = e - n;
  if (r > 1) {
    const o = i / r;
    t.children[n + 1].shift += o, s.shift -= o, s.change -= i - o;
  }
}, kn = (t) => t.hasChildren ? t.firstChild : t.lThr, wn = (t) => t.hasChildren ? t.lastChild : t.rThr, In = (t, e, n, i) => {
  const s = t.firstChild, r = s.lExt, o = t.children[e];
  r.lThr = n;
  const l = i - n.relX - s.lExtRelX;
  r.relX += l, r.prelim -= l, s.lExt = o.lExt, s.lExtRelX = o.lExtRelX;
}, Sn = (t, e, n, i) => {
  const s = t.children[e], r = s.rExt, o = t.children[e - 1];
  r.rThr = n;
  const l = i - n.relX - s.rExtRelX;
  r.relX += l, r.prelim -= l, s.rExt = o.rExt, s.rExtRelX = o.rExtRelX;
}, An = (t) => {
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
}, En = (t, e, n) => {
  for (; n !== null && t >= n.lowY; )
    n = n.next;
  return {
    lowY: t,
    index: e,
    next: n
  };
}, ft = Math.PI, Dt = 2 * ft, et = 1e-6, Pn = Dt - et;
function Ie(t) {
  this._ += t[0];
  for (let e = 1, n = t.length; e < n; ++e)
    this._ += arguments[e] + t[e];
}
function $n(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return Ie;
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
function qn(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return Se;
  const n = 10 ** e, i = function(s) {
    return Math.round(s * n);
  };
  return function(s, r, o, l) {
    return i(s) === i(o) && i(r) === i(l);
  };
}
class Cn {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? Ie : $n(e), this._equal = e == null ? Se : qn(e);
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
    else if (g > et) if (!(Math.abs(y * u - _ * h) > et) || !r)
      this._append`L${this._x1 = e},${this._y1 = n}`;
    else {
      let b = i - o, E = s - l, A = u * u + _ * _, B = b * b + E * E, Z = Math.sqrt(A), D = Math.sqrt(g), lt = r * Math.tan((ft - Math.acos((A + g - B) / (2 * Z * D))) / 2), G = lt / D, yt = lt / Z;
      Math.abs(G - 1) > et && this._append`L${e + G * h},${n + G * y}`, this._append`A${r},${r},0,0,${+(y * b > h * E)},${this._x1 = e + yt * u},${this._y1 = n + yt * _}`;
    }
  }
  arc(e, n, i, s, r, o) {
    if (e = +e, n = +n, i = +i, o = !!o, i < 0) throw new Error(`negative radius: ${i}`);
    let l = i * Math.cos(s), u = i * Math.sin(s), _ = e + l, h = n + u, y = 1 ^ o, g = o ? s - r : r - s;
    if (this._x1 === null ? this._append`M${_},${h}` : (Math.abs(this._x1 - _) > et || Math.abs(this._y1 - h) > et) && this._append`L${_},${h}`, !!i) {
      if (g < 0 && (g = g % Dt + Dt), g > Pn)
        this._append`A${i},${i},0,1,${y},${e - l},${n - u}A${i},${i},0,1,${y},${this._x1 = _},${this._y1 = h}`;
      else if (g > et) {
        const b = e + i * Math.cos(r), E = n + i * Math.sin(r);
        if (g >= ft && this._equal(_, h, b, E)) {
          g /= 2;
          let A = s + g;
          this._append`A${i},${i},0,${+(g >= ft)},${y},${e + i * Math.cos(A)},${n + i * Math.sin(A)}`;
        }
        this._append`A${i},${i},0,${+(g >= ft)},${y},${this._x1 = b},${this._y1 = E}`;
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
function he(t) {
  return function() {
    return t;
  };
}
const fe = 1e-12;
function jn(t) {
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
  }, () => new Cn(e);
}
var Mn = Array.prototype.slice;
function Nn(t) {
  return t[0];
}
function Tn(t) {
  return t[1];
}
class On {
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
function Bn(t) {
  return new On(t, !0);
}
function zn(t) {
  return t.source;
}
function Rn(t) {
  return t.target;
}
function Un(t) {
  let e = zn, n = Rn, i = Nn, s = Tn, r = null, o = null, l = jn(u);
  function u() {
    let _;
    const h = Mn.call(arguments), y = e.apply(this, h), g = n.apply(this, h);
    if (r == null && (o = t(_ = l())), o.lineStart(), h[0] = y, o.point(+i.apply(this, h), +s.apply(this, h)), h[0] = g, o.point(+i.apply(this, h), +s.apply(this, h)), o.lineEnd(), _) return o = null, _ + "" || null;
  }
  return u.source = function(_) {
    return arguments.length ? (e = _, u) : e;
  }, u.target = function(_) {
    return arguments.length ? (n = _, u) : n;
  }, u.x = function(_) {
    return arguments.length ? (i = typeof _ == "function" ? _ : he(+_), u) : i;
  }, u.y = function(_) {
    return arguments.length ? (s = typeof _ == "function" ? _ : he(+_), u) : s;
  }, u.context = function(_) {
    return arguments.length ? (_ == null ? r = o = null : o = t(r = _), u) : r;
  }, u;
}
function Xn() {
  return Un(Bn);
}
function Et() {
}
function _e(t, e, n) {
  t._context.bezierCurveTo(
    (2 * t._x0 + t._x1) / 3,
    (2 * t._y0 + t._y1) / 3,
    (t._x0 + 2 * t._x1) / 3,
    (t._y0 + 2 * t._y1) / 3,
    (t._x0 + 4 * t._x1 + e) / 6,
    (t._y0 + 4 * t._y1 + n) / 6
  );
}
function Vt(t) {
  this._context = t;
}
Vt.prototype = {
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
        _e(this, this._x1, this._y1);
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
        _e(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function Ae(t, e) {
  this._basis = new Vt(t), this._beta = e;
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
    return e === 1 ? new Vt(i) : new Ae(i, e);
  }
  return n.beta = function(i) {
    return t(+i);
  }, n;
})(0.85);
function Pt(t, e, n) {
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
        Pt(this, this._x1, this._y1);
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
        Pt(this, t, e);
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
function Kt(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
Kt.prototype = {
  areaStart: Et,
  areaEnd: Et,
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
        Pt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new Kt(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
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
        Pt(this, t, e);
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
function Jt(t, e, n) {
  var i = t._x1, s = t._y1, r = t._x2, o = t._y2;
  if (t._l01_a > fe) {
    var l = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, u = 3 * t._l01_a * (t._l01_a + t._l12_a);
    i = (i * l - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / u, s = (s * l - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / u;
  }
  if (t._l23_a > fe) {
    var _ = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, h = 3 * t._l23_a * (t._l23_a + t._l12_a);
    r = (r * _ + t._x1 * t._l23_2a - e * t._l12_2a) / h, o = (o * _ + t._y1 * t._l23_2a - n * t._l12_2a) / h;
  }
  t._context.bezierCurveTo(i, s, r, o, t._x2, t._y2);
}
function Ee(t, e) {
  this._context = t, this._alpha = e;
}
Ee.prototype = {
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
        Jt(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Ee(i, e) : new Zt(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Pe(t, e) {
  this._context = t, this._alpha = e;
}
Pe.prototype = {
  areaStart: Et,
  areaEnd: Et,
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
        Jt(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Pe(i, e) : new Kt(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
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
        Jt(this, t, e);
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
function de(t) {
  return t < 0 ? -1 : 1;
}
function pe(t, e, n) {
  var i = t._x1 - t._x0, s = e - t._x1, r = (t._y1 - t._y0) / (i || s < 0 && -0), o = (n - t._y1) / (s || i < 0 && -0), l = (r * s + o * i) / (i + s);
  return (de(r) + de(o)) * Math.min(Math.abs(r), Math.abs(o), 0.5 * Math.abs(l)) || 0;
}
function ye(t, e) {
  var n = t._x1 - t._x0;
  return n ? (3 * (t._y1 - t._y0) / n - e) / 2 : e;
}
function Ot(t, e, n) {
  var i = t._x0, s = t._y0, r = t._x1, o = t._y1, l = (r - i) / 3;
  t._context.bezierCurveTo(i + l, s + l * e, r - l, o - l * n, r, o);
}
function Lt(t) {
  this._context = t;
}
Lt.prototype = {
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
        Ot(this, this._t0, ye(this, this._t0));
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
          this._point = 3, Ot(this, ye(this, n = pe(this, t, e)), n);
          break;
        default:
          Ot(this, this._t0, n = pe(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = n;
    }
  }
};
Object.create(Lt.prototype).point = function(t, e) {
  Lt.prototype.point.call(this, e, t);
};
const ge = [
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
], rt = [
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
], Dn = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function Ln(t) {
  const e = [...t.matchAll(Dn)];
  if (e.length === 0) return t;
  let n = t;
  for (const i of e)
    try {
      const s = await w.Editor.getBlock(i[1]), r = s?.content ? te(s.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(r);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function te(t) {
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
function Gn(t) {
  const e = t.content ?? "", n = t.properties;
  if (n) {
    for (const r of Object.keys(n))
      if (r.toLowerCase().indexOf("markmapdisplay") !== -1 && n[r] === "hidden")
        return !1;
  }
  if (e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const i = te(e).replace(/^[#\s]+/, "").trim(), s = Array.isArray(t.children) && t.children.length > 0;
  return i.length > 0 || s;
}
async function Gt(t) {
  if (!Gn(t)) return null;
  const e = await Ln(t.content ?? ""), n = te(e).replace(/^[#\s]+/, "").trim(), i = t.collapsed === !0, s = [];
  if (!i && Array.isArray(t.children))
    for (const r of t.children) {
      const o = await Gt(r);
      o && s.push(o);
    }
  return !n && s.length === 0 ? null : { title: n || " ", uuid: t.uuid ?? null, children: s };
}
function Fn(t) {
  return { width: Math.min(320, Math.max(40, t.length * 7.5 + 16)), height: 28 };
}
function qe(t, e, n) {
  const { width: i, height: s } = Fn(t.title);
  return {
    title: t.title,
    uuid: t.uuid,
    width: i,
    height: s,
    depth: e,
    branch: n,
    children: t.children.map(
      (r, o) => qe(r, e + 1, e === 0 ? o : n)
    )
  };
}
const Bt = 12, be = 60;
function Hn(t) {
  const e = ve({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (l) => [l.data.height + Bt, l.data.width + be],
    spacing: (l, u) => l.parent === u.parent ? 0 : be / 2
  }), n = e.hierarchy(t);
  e(n);
  const i = [];
  let s = 1 / 0, r = -1 / 0, o = -1 / 0;
  return n.each((l) => {
    const u = l.y, _ = l.x;
    i.push({ node: l.data, cx: u, cy: _ }), s = Math.min(s, _ - (l.data.height + Bt) / 2), r = Math.max(r, _ + (l.data.height + Bt) / 2), o = Math.max(o, u + l.data.width);
  }), { nodes: i, width: o, height: r - s };
}
const Yn = Xn().x((t) => t[0]).y((t) => t[1]);
function Wn(t, e, n, i) {
  const s = String(Yn({ source: [t, e], target: [n, i] })), r = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    s
  );
  if (!r) return [];
  const o = r.slice(1).map(Number);
  return [
    { type: "move", x: o[0] - t, y: o[1] - e },
    { type: "cubic", x1: o[2] - t, y1: o[3] - e, x2: o[4] - t, y2: o[5] - e, x: o[6] - t, y: o[7] - e }
  ];
}
w.ready(async () => {
  const t = w.state(null), e = w.state(!1), n = w.state({}), i = w.state("light-gray");
  w.Settings.get("markmapTheme").then((p) => {
    typeof p == "string" && rt.some((c) => c.key === p) && (i.value = p);
  });
  const s = { offsetX: 0, offsetY: 0, scale: 1 }, r = w.state(0), o = w.state(null), l = ["#000000", "#ff0000", "#ff8c00", "#ffd700", "#00a000", "#0000cd", "#8b00ff", "#8b4513"], u = w.state(!1);
  let _ = !0;
  try {
    k.canvas({ panEnabled: !0, children: [] });
  } catch {
    _ = !1;
  }
  const h = w.state("draw"), y = w.state(0), g = w.state(2), b = w.state([]), E = [];
  let A = null, B = 0;
  const Z = (p) => {
    A && (B += 1, !(B < 6) && (B = 0, b.value = [...b.value]));
  };
  async function D() {
    e.value = !0;
    try {
      const p = await w.Editor.getCurrentBlock();
      if (p?.uuid) {
        const I = await w.Editor.getBlockTree(p.uuid), P = I ? await Gt(I) : null;
        t.value = P, e.value = !1;
        return;
      }
      const c = await w.Editor.getCurrentPageBlocksTree(), m = [];
      for (const I of c ?? []) {
        const P = await Gt(I);
        P && m.push(P);
      }
      if (m.length === 0)
        t.value = null;
      else if (m.length === 1)
        t.value = m[0];
      else {
        const I = await w.Editor.getCurrentPage();
        t.value = {
          title: I?.name ?? "page",
          uuid: null,
          children: m
        };
      }
    } catch {
      t.value = null;
    }
    e.value = !1;
  }
  const lt = () => {
    D().then(() => {
      qt();
    });
  };
  await w.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    lt
  ), await w.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "mod+m" },
    lt
  ), w.App.onGraphChanged(() => {
    D();
  });
  let G = /* @__PURE__ */ new Map();
  const yt = (p) => {
    G = /* @__PURE__ */ new Map();
    const c = (m, I) => {
      m.uuid && G.set(m.uuid, { node: m, parent: I });
      for (const P of m.children) c(P, m);
    };
    c(p, null);
  }, gt = (p) => {
    s.scale = Math.min(4, Math.max(0.2, s.scale * p)), r.value += 1;
  }, Ce = 720, je = 480;
  let $t = { width: 400, height: 200 };
  const qt = () => {
    const p = Math.min(
      2,
      Math.max(0.2, Math.min(Ce / $t.width, je / $t.height))
    );
    s.scale = p, s.offsetX = 8, s.offsetY = 8, r.value += 1;
  }, Me = (p) => {
    const c = t.value;
    if (!c) return;
    const m = {}, I = (P, z) => {
      z >= p && P.uuid && P.children.length > 0 && (m[P.uuid] = !0);
      for (const F of P.children) I(F, z + 1);
    };
    I(c, 0), n.value = m;
  }, K = (p) => {
    const c = t.value;
    if (!c) return;
    const m = o.value;
    if (!m) {
      c.uuid ? o.value = c.uuid : c.children[0]?.uuid && (o.value = c.children[0].uuid ?? null);
      return;
    }
    const I = G.get(m);
    if (I) {
      if (p === "parent" && I.parent?.uuid)
        o.value = I.parent.uuid;
      else if (p === "child" && I.node.children[0]?.uuid)
        o.value = I.node.children[0].uuid ?? null;
      else if ((p === "next" || p === "prev") && I.parent) {
        const P = I.parent.children, z = P.findIndex((H) => H.uuid === m), N = P[z + (p === "next" ? 1 : -1)];
        N?.uuid && (o.value = N.uuid);
      }
    }
  }, Ne = (p) => {
    const c = p.points;
    if (c.length < 2) return [];
    const [m, I] = c[0], [P, z] = c[c.length - 1], F = ($, q) => [$ - m, q - I];
    if (p.mode === "draw") {
      const $ = [{ type: "move", x: 0, y: 0 }];
      for (let q = 1; q < c.length; q++) {
        const [L, M] = F(c[q][0], c[q][1]);
        $.push({ type: "line", x: L, y: M });
      }
      return $;
    }
    if (p.mode === "line" || p.mode === "arrow") {
      const [$, q] = F(P, z), L = [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: $, y: q }
      ];
      if (p.mode === "arrow") {
        const M = Math.hypot($, q) || 1, ut = $ / M, ht = q / M, xt = Math.min(14, M / 2) + p.width;
        for (const jt of [1, -1]) {
          const J = 30 * Math.PI / 180 * jt, f = ut * Math.cos(J) - ht * Math.sin(J), x = ut * Math.sin(J) + ht * Math.cos(J);
          L.push({ type: "move", x: $, y: q }), L.push({ type: "line", x: $ - f * xt, y: q - x * xt });
        }
      }
      return L;
    }
    const [N, H] = F(P, z);
    if (p.mode === "rectangle")
      return [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: N, y: 0 },
        { type: "line", x: N, y: H },
        { type: "line", x: 0, y: H },
        { type: "line", x: 0, y: 0 }
      ];
    const bt = [], Ct = N / 2, mt = H / 2, ct = Math.abs(N) / 2, Q = Math.abs(H) / 2, Y = 32;
    for (let $ = 0; $ <= Y; $++) {
      const q = $ / Y * Math.PI * 2, L = Ct + ct * Math.cos(q), M = mt + Q * Math.sin(q);
      bt.push({ type: $ === 0 ? "move" : "line", x: L, y: M });
    }
    return bt;
  }, Te = (p) => {
    if (!u.value) return;
    const c = p;
    !c || typeof c.x != "number" || typeof c.y != "number" || (c.type === "down" ? (A = {
      mode: h.value,
      color: l[y.value % l.length],
      width: g.value,
      points: [[c.x, c.y]]
    }, E.length = 0) : c.type === "move" && A ? (A.points.push([c.x, c.y]), Z()) : (c.type === "up" || c.type === "cancel") && A && (A.points.push([c.x, c.y]), b.value = [...b.value, A], A = null));
  };
  w.UI.onKey((p) => {
    const c = p.key;
    if ((p.ctrl || p.meta) && c === "p") {
      u.value = !u.value;
      return;
    }
    if (u.value && (p.ctrl || p.meta) && c === "z") {
      if (p.shift) {
        const m = E.pop();
        m && (b.value = [...b.value, m]);
      } else {
        const m = [...b.value], I = m.pop();
        I && (E.push(I), b.value = m);
      }
      return;
    }
    if (u.value && !p.ctrl && !p.meta) {
      if (c >= "1" && c <= "8" && c.length === 1) {
        y.value = Number(c) - 1;
        return;
      }
      const m = {
        d: "draw",
        l: "line",
        t: "rectangle",
        r: "ellipse",
        a: "arrow"
      };
      if (c === "c") {
        b.value = [], E.length = 0;
        return;
      }
      if (m[c]) {
        h.value = m[c];
        return;
      }
    }
    p.ctrl || p.meta || p.alt || (c === "q" ? w.UI.setSurfaceVisible("main", !1) : c === "r" || c === "`" ? D() : c === "-" ? gt(1 / 1.25) : c === "=" ? gt(1.25) : c === " " || c === "0" ? qt() : c >= "1" && c <= "5" && c.length === 1 ? Me(Number(c)) : c === "9" ? n.value = {} : c === "h" ? K("parent") : c === "l" ? K("child") : c === "j" ? K("next") : c === "k" || c === "p" ? K("prev") : c === "n" ? K("next") : c === "b" ? K("parent") : c === "," || c === "." ? o.value = null : c === "ArrowLeft" || c === "H" && p.shift ? (s.offsetX += 80, r.value += 1) : c === "ArrowRight" || c === "L" && p.shift ? (s.offsetX -= 80, r.value += 1) : c === "ArrowUp" || c === "K" && p.shift ? (s.offsetY += 80, r.value += 1) : (c === "ArrowDown" || c === "J" && p.shift) && (s.offsetY -= 80, r.value += 1));
  }), await w.UI.popup({ key: "main", title: "Markmap" }, () => {
    const p = t.value;
    if (!p)
      return k.column({ gap: 8, padding: 12 }, [
        k.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    yt(p), r.value;
    const c = rt.find((f) => f.key === i.value) ?? rt[0], m = n.value, I = /* @__PURE__ */ new Map(), P = (f) => {
      f.uuid && I.set(f.uuid, f.children.length);
      for (const x of f.children) P(x);
    };
    P(p);
    const z = (f) => ({
      ...f,
      children: f.uuid && m[f.uuid] ? [] : f.children.map(z)
    }), F = qe(z(p), 0, 0), { nodes: N, width: H, height: bt } = Hn(F);
    $t = { width: Math.max(80, H), height: Math.max(60, bt) };
    const Ct = /* @__PURE__ */ new Map(), mt = /* @__PURE__ */ new Map();
    for (const f of N) {
      Ct.set(f.node, f);
      for (const x of f.node.children)
        N.find((st) => st.node === x) && mt.set(x, f);
    }
    let ct = 1 / 0;
    for (const f of N) ct = Math.min(ct, f.cy - f.node.height / 2);
    const Q = -ct + 8, Y = 8, $ = o.value, q = /* @__PURE__ */ new Set();
    if ($) {
      const f = G.get($);
      if (f) {
        const x = (j) => {
          j.uuid && q.add(j.uuid);
          for (const st of j.children) x(st);
        };
        x(f.node);
      }
    }
    const L = (f) => $ ? ((j, st, W) => {
      const tt = [1, 3, 5].map((R) => parseInt(j.slice(R, R + 2), 16)), Mt = [1, 3, 5].map((R) => parseInt(st.slice(R, R + 2), 16));
      return "#" + tt.map((R, vt) => Math.round(R + (Mt[vt] - R) * W).toString(16).padStart(2, "0")).join("");
    })(f, c.bg, 0.75) : f, M = [];
    for (const f of N) {
      const x = ge[f.node.branch % ge.length];
      f.cx + Y, f.cy + Q;
      const j = mt.get(f.node);
      if (j) {
        const W = j.cx + Y + j.node.width, tt = j.cy + Q, Mt = f.cx + Y, R = f.cy + Q, vt = Wn(W, tt, Mt, R);
        if (vt.length > 0) {
          const Oe = !$ || (f.node.uuid ? q.has(f.node.uuid) : !1) && (j.node.uuid ? q.has(j.node.uuid) : !0);
          M.push(
            k.path({
              key: `edge-${f.cx}-${f.cy}`,
              x: W,
              y: tt,
              commands: vt,
              stroke: Oe ? x : L(x),
              strokeWidth: 1.5
            })
          );
        }
      }
      if (M.push(
        k.positioned({
          key: `node-${f.node.uuid ?? `${f.cx}-${f.cy}`}`,
          x: f.cx + Y,
          y: f.cy + Q - f.node.height / 2,
          child: k.button({
            label: f.node.title,
            variant: "ghost",
            onPress: () => {
              f.node.uuid && w.App.navigate({ kind: "block", uuid: f.node.uuid });
            }
          })
        })
      ), (f.node.uuid && I.get(f.node.uuid) || 0) > 0 && f.node.uuid) {
        const W = f.node.uuid, tt = m[W] === !0;
        M.push(
          k.positioned({
            key: `toggle-${W}`,
            x: f.cx + Y + f.node.width + 2,
            y: f.cy + Q - 9,
            child: k.button({
              label: tt ? "●" : "○",
              variant: "ghost",
              onPress: () => {
                n.value = { ...n.value, [W]: !tt };
              }
            })
          })
        );
      }
    }
    const ut = b.value, ht = A ? [...ut, A] : ut;
    for (let f = 0; f < ht.length; f++) {
      const x = ht[f], j = Ne(x);
      j.length === 0 || x.points.length === 0 || M.push(
        k.path({
          key: `pen-${f}-${x.points.length}`,
          x: x.points[0][0],
          y: x.points[0][1],
          commands: j,
          stroke: x.color,
          strokeWidth: x.width
        })
      );
    }
    const xt = rt.map(
      (f) => k.button({
        label: "",
        variant: "ghost",
        children: [k.text({ content: "●", color: f.bg, size: 14 })],
        onPress: () => {
          i.value = f.key, w.Settings.set("markmapTheme", f.key);
        }
      })
    ), jt = k.row({ gap: 2, padding: 4, background: c.bg }, [
      ...xt,
      k.button({
        label: "",
        variant: "ghost",
        children: [k.text({ content: "🎲", color: c.fg, size: 14 })],
        onPress: () => {
          const f = rt[Math.floor(Math.random() * rt.length)];
          i.value = f.key, w.Settings.set("markmapTheme", f.key);
        }
      }),
      k.button({
        label: "",
        variant: "ghost",
        children: [k.text({ content: "−", color: c.fg, size: 14 })],
        onPress: () => gt(1 / 1.25)
      }),
      k.button({
        label: "",
        variant: "ghost",
        children: [k.text({ content: "+", color: c.fg, size: 14 })],
        onPress: () => gt(1.25)
      }),
      k.button({
        label: "",
        variant: "ghost",
        children: [k.text({ content: "⤢", color: c.fg, size: 14 })],
        onPress: () => qt()
      }),
      k.button({
        label: "",
        variant: "ghost",
        children: [k.text({ content: "✏", color: u.value ? "#d62728" : c.fg, size: 14 })],
        onPress: () => {
          u.value = !u.value;
        }
      }),
      ...u.value ? l.map(
        (f, x) => k.button({
          label: "",
          variant: "ghost",
          children: [k.text({
            content: "●",
            color: f,
            size: x === y.value ? 16 : 11
          })],
          onPress: () => {
            y.value = x;
          }
        })
      ) : []
    ]), J = {
      children: M,
      background: c.bg,
      offsetX: s.offsetX,
      offsetY: s.offsetY,
      scale: s.scale,
      onPointer: Te,
      onViewport: (f) => {
        const x = f;
        x && typeof x.offsetX == "number" && (s.offsetX = x.offsetX, s.offsetY = x.offsetY ?? s.offsetY, s.scale = x.scale ?? s.scale);
      }
    };
    return _ && (J.panEnabled = !u.value), k.column({ background: c.bg }, [
      jt,
      k.scroll(k.canvas(J))
    ]);
  }), await D();
});
export {
  Vn as run
};
