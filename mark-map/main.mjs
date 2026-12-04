const ke = [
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
const un = /* @__PURE__ */ new Set([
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
function B(t) {
  let e = 0;
  for (const n of t) {
    const i = n.codePointAt(0);
    i >= 55296 && i <= 57343 && l("Invalid_request"), e += i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
  }
  return e;
}
function S(t) {
  let e = 0, n = 0;
  const i = /* @__PURE__ */ new Set();
  function s(o) {
    const c = B(o);
    return n += c, (c > 32768 || n > 65536) && l("Resource_limit"), o;
  }
  function r(o, c) {
    if ((++e > 4096 || c > 16 || (n += 16) > 65536) && l("Resource_limit"), o === null) return null;
    if (typeof o == "boolean") return o;
    if (typeof o == "string") return s(o);
    if (typeof o == "number")
      return Number.isFinite(o) || l("Invalid_request"), o;
    (typeof o != "object" || i.has(o)) && l("Invalid_request");
    const u = Array.isArray(o), d = Object.getPrototypeOf(o);
    (u ? d !== Array.prototype : d !== Object.prototype && d !== null) && l("Invalid_request"), i.add(o);
    try {
      const f = Object.getOwnPropertyDescriptors(o);
      if (Reflect.ownKeys(f).some((m) => typeof m != "string") && l("Invalid_request"), u)
        return o.length > 4096 && l("Resource_limit"), Object.keys(f).length !== o.length + 1 && l("Invalid_request"), Array.from({ length: o.length }, (m, w) => {
          const E = f[String(w)];
          return (!E || !("value" in E)) && l("Invalid_request"), r(E.value, c + 1);
        });
      const _ = /* @__PURE__ */ Object.create(null);
      for (const m of Object.keys(f)) {
        const w = f[m];
        "value" in w || l("Invalid_request"), _[s(m)] = r(w.value, c + 1);
      }
      return _;
    } finally {
      i.delete(o);
    }
  }
  return r(t, 0);
}
function A(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && l("Invalid_request"), t;
  if (typeof t == "string")
    return S(t), t.length || l("Invalid_request"), t;
  const e = S(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && l("Invalid_request"), { uuid: e.uuid };
}
function we(t) {
  if (t === void 0) return !1;
  const e = S(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && l("Invalid_request"), e.includeChildren === !0;
}
function fn(t) {
  typeof t != "string" && l("Invalid_request"), S(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || l("Invalid_request"), e;
}
function H(t) {
  return new Proxy(Object.freeze(t), {
    get(e, n, i) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(e, n) && l("Unsupported"), Reflect.get(e, n, i);
    }
  });
}
function Ft(t) {
  const e = S(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
  for (const [n, i] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(n) && l("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && l("Invalid_request") : (!["before", "sibling", "start", "end"].includes(n) || typeof i != "boolean") && l("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && l("Invalid_request"), e;
}
function gt(t, e = !1) {
  const n = S(t);
  (!n || typeof n != "object" || Array.isArray(n)) && l("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && l("Resource_limit");
  for (const [s, r] of i)
    jt(s), r === null ? e || l("Invalid_request") : typeof r != "string" && typeof r != "number" && typeof r != "boolean" && l("Unsupported");
  return Object.fromEntries(i);
}
function dn(t) {
  const e = S(t);
  (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
  for (const [n, i] of Object.entries(e))
    (n === "uuid" || n === "customUUID") && l("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && l("Invalid_request"), n === "keepUUID" && i && l("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function _n(t) {
  const e = S(t);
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
      content: J(r.content),
      properties: o,
      children: Array.isArray(r.children) ? r.children.map(s) : []
    };
  };
  return (Array.isArray(e) ? e : [e]).map(s);
}
function Ie(t) {
  const e = S(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "properties")) && l("Invalid_request"), gt("properties" in e ? e.properties : {});
}
function jt(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && l("Invalid_request"), B(t) > 64 && l("Resource_limit"), t;
}
function J(t) {
  return typeof t != "string" && l("Invalid_request"), S(t);
}
function pn(t, e, n = !1) {
  if (t === void 0) return;
  const i = S(t);
  (!i || typeof i != "object" || Array.isArray(i)) && l("Invalid_request");
  for (const [s, r] of Object.entries(i))
    e.includes(s) || l("Invalid_request"), n && typeof r != "boolean" && l("Invalid_request"), (!n || r !== !1) && l("Unsupported");
}
function yn(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || l("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > ke.length || e.some((n) => !ke.includes(n)) || new Set(e).size !== e.length) && l("Invalid_request"), H({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let mt = null, Ot = null, Yt = !1, nt = !1;
const it = /* @__PURE__ */ new Set(), Wt = [], Nt = [];
let Vt = 0;
function ee(t) {
  return it.add(t), Promise.prototype.then.call(
    t,
    () => it.delete(t),
    () => it.delete(t)
  ), t;
}
class gn extends Promise {
  then(e, n) {
    return ee(super.then(e, n));
  }
}
function y(t) {
  if (!mt) return Promise.reject(new K("Invalid_request"));
  const e = t(mt).catch((n) => {
    throw typeof n == "string" && un.has(n) ? new K(n) : n;
  });
  return ee(e);
}
function mn(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new K("Unsupported")) : Yt ? t === void 0 ? Promise.resolve() : Promise.reject(new K("Unsupported")) : new gn(
    (e, n) => Wt.push({ callback: t, resolve: e, reject: n })
  );
}
function ct(t, e) {
  const n = e.map((i) => {
    if (i instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(i, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && l("Invalid_request"), s.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(S(i));
  }).join(" ");
  Vt += B(n), (Vt > 8192 || Nt.length >= 32) && l("Resource_limit"), Nt.push({ level: t, text: n });
}
function Se(t, ...e) {
  (typeof t != "string" || !t.length) && l("Invalid_request");
  const n = S({ query: t, inputs: e });
  return y(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const Ue = /* @__PURE__ */ new Map(), Ae = /* @__PURE__ */ new Map();
function bn(t) {
  return y(
    (e) => e.allocateCallback(
      (n, i) => bt(n, async () => (await t(i ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && l("Invalid_request"), e.slot));
}
function xn(t, e, n) {
  n.set(t, e);
  let i = Ae.get(t);
  return i || (i = bn((s) => {
    const r = Ue.get(t);
    if (r) return r(s);
  }), Ae.set(t, i)), i;
}
function ne(t) {
  for (const [e, n] of t) Ue.set(e, n);
}
async function ht(t, e, n, i) {
  if (e > 64 && l("Resource_limit"), t !== null && typeof t == "object" && ie.has(t))
    return ht(t.value, e, n, i);
  if (typeof t == "function")
    return { slot: await xn(n.join("/"), t, i) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return B(t) > 65536 && l("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || l("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && l("Resource_limit");
    const s = [];
    for (let r = 0; r < t.length; r++)
      s.push(await ht(t[r], e + 1, [...n, String(r)], i));
    return s;
  }
  if (typeof t == "object") {
    const s = Object.getPrototypeOf(t);
    s !== Object.prototype && s !== null && l("Invalid_request");
    const r = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t))
      B(o) > 128 && l("Resource_limit"), r[o] = await ht(
        t[o],
        e + 1,
        [...n, o],
        i
      );
    return r;
  }
  l("Invalid_request");
}
const Zt = /* @__PURE__ */ new Map();
let Gt = !1;
function vn() {
  if (Gt || Zt.size === 0) return;
  Gt = !0;
  const t = Promise.resolve().then(async () => {
    Gt = !1;
    for (const [e, n] of Zt)
      try {
        const i = /* @__PURE__ */ new Map(), s = await ht(await n(), 0, [e], i);
        await y((r) => r.setUiTree(e, s)), ne(i);
      } catch (i) {
        if (i instanceof K && i.code === "Invalid_request")
          return;
        ct("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  ee(t);
}
const ie = /* @__PURE__ */ new WeakSet();
function kn(t) {
  let e = t;
  const n = {
    get value() {
      return e;
    },
    set value(i) {
      Object.is(i, e) || (e = i, vn());
    }
  };
  return ie.add(n), n;
}
function wn(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && l("Invalid_request"), B(t) > 64 && l("Resource_limit"), t;
}
function N(t, e, n) {
  for (const i of Object.keys(t))
    e.includes(i) || l("Invalid_request");
  typeof n != "string" && l("Invalid_request");
}
function C(t, e) {
  return Object.freeze({ type: t, ...e });
}
const b = H({
  text(t) {
    return typeof t == "string" ? C("text", { content: t }) : (N(t, ["content", "size", "weight", "color", "mono", "align"], "text"), C("text", t));
  },
  button(t) {
    return N(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && l("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && l("Invalid_request"), C("button", t);
  },
  input(t) {
    return N(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && l("Invalid_request"), C("text-input", t);
  },
  checkbox(t) {
    return N(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && l("Invalid_request"), C("checkbox", t);
  },
  link(t) {
    return N(t, ["label", "url"], "link"), C("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? C("column", { children: t }) : (N(t, ["gap", "padding", "cross", "background", "children"], "column"), C("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? C("row", { children: t }) : (N(t, ["gap", "padding", "cross", "background", "children"], "row"), C("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return C("grid", { columns: 1, children: t });
    N(t, ["columns", "gap", "padding", "children"], "grid");
    const n = t.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && ie.has(n)) && l("Invalid_request"), C("grid", { ...t, children: e ?? t.children });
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
    return Array.isArray(t) ? C("canvas", { children: t }) : (N(t, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onViewport", "onMeasure"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function" || t.onMeasure !== void 0 && typeof t.onMeasure != "function" || t.panEnabled !== void 0 && typeof t.panEnabled != "boolean") && l("Invalid_request"), C("canvas", {
      ...t,
      children: e ?? t.children
    }));
  },
  positioned(t) {
    return N(t, ["key", "x", "y", "measure", "child"], "positioned"), t.measure !== void 0 && typeof t.measure != "boolean" && l("Invalid_request"), Object.freeze({ type: "node", ...t });
  },
  path(t) {
    return N(
      t,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    ), Object.freeze({ type: "path", ...t });
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(t) {
    return N(t, ["uuid", "editable"], "block"), C("block", t);
  }
});
function Ee(t, e, n) {
  if (!nt) return Promise.reject(new K("Unsupported"));
  typeof n != "function" && l("Invalid_request");
  const i = S(e);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && l("Invalid_request"), t === "shortcut" && typeof i.binding != "string" && l("Invalid_request");
  const s = {
    kind: t,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (s.icon = i.icon), typeof i.binding == "string" && (s.binding = i.binding), y(
    (r) => r.registerChrome(
      S(s),
      (o) => bt(o, async () => (await n(), []))
    )
  );
}
function Pe(t) {
  const e = S(t);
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
const $e = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, qe = { settings: !1, theme: !1, graph: !1, key: !1 };
function Tt(t, e) {
  return typeof e != "function" && l("Invalid_request"), $e[t].push(e), qe[t] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      t,
      (i, s) => bt(i, async () => {
        const r = S(s);
        for (const o of $e[t]) await o(r);
        return [];
      })
    )
  ).then(() => {
    qe[t] = !0;
  });
}
async function Ce(t, e, n) {
  typeof n != "function" && l("Invalid_request");
  const i = S(e), s = ["key", "title", "width", "height"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((d) => !s.includes(d)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1)) && l("Invalid_request"), (B(i.key) > 64 || B(i.title) > 128) && l("Resource_limit");
  const r = i.key, o = { key: r, title: i.title, kind: t };
  typeof i.width == "number" && (o.width = i.width), typeof i.height == "number" && (o.height = i.height), await y((d) => d.registerSurface(o)), Zt.set(r, n);
  const c = /* @__PURE__ */ new Map(), u = await ht(await n(), 0, [r], c);
  await y((d) => d.setUiTree(r, u)), ne(c);
}
const v = H({
  ready: mn,
  get baseInfo() {
    return Ot || l("Invalid_request"), Ot;
  },
  Editor: H({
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
      const i = A(t), s = _n(e), r = dn(n);
      return y((o) => o.insertBatchBlock(i, s, r));
    },
    prependBlockInPage(t, e, n = {}) {
      const i = A(t), s = J(e), r = Ie(n);
      return y(
        (o) => o.insertPageBlock(i, s, "prepend", r)
      );
    },
    appendBlockInPage(t, e, n = {}) {
      const i = A(t), s = J(e), r = Ie(n);
      return y(
        (o) => o.insertPageBlock(i, s, "append", r)
      );
    },
    patchBlockProperties(t, e) {
      const n = A(t), i = gt(e, !0);
      return y((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const n = A(t), i = gt(e);
      return y((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(t, e, n = {}) {
      const i = A(t), s = J(e), r = S(n);
      (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request");
      const { properties: o = {}, ...c } = r, u = gt(o), d = Ft(c);
      return y(
        (f) => f.createBlockWithProperties(i, s, d, u)
      );
    },
    getCurrentPageBlocksTree() {
      return y((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return y((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const n = A(t), i = fn(e);
      return y((s) => s.getBlockProperty(n, i));
    },
    getPageProperties(t) {
      const e = A(t);
      return y((n) => n.getPageProperties(e));
    },
    getTodayPage() {
      return y((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && l("Unsupported"), y((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = A(t);
      return y((n) => n.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = A(t);
      return y((n) => n.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = A(t);
      return y((n) => n.removeBlock(e));
    },
    moveBlock(t, e, n = {}) {
      const i = A(t), s = A(e), r = S(n);
      return (!r || typeof r != "object" || Array.isArray(r) || Object.entries(r).some(
        ([o, c]) => !["before", "children"].includes(o) || typeof c != "boolean"
      ) || r.before && r.children) && l("Invalid_request"), y((o) => o.moveBlock(i, s, r));
    },
    createPage(t, e, n = {}) {
      const i = J(t), s = S(n);
      if (i.trim() || l("Invalid_request"), e !== void 0) {
        const r = S(e);
        (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request"), Object.keys(r).length && l("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && l("Invalid_request");
      for (const [r, o] of Object.entries(s))
        r === "customUUID" ? (typeof o != "string" && l("Invalid_request"), Ft({ customUUID: o })) : r === "redirect" ? o !== !1 && l("Unsupported") : ["journal", "class", "schema"].includes(r) ? l("Unsupported") : l("Invalid_request");
      return y((r) => r.createPage(i, s));
    },
    renamePage(t, e) {
      const n = A(t), i = J(e);
      return i.trim() || l("Invalid_request"), y((s) => s.renamePage(n, i));
    },
    deletePage(t) {
      const e = A(t);
      return y((n) => n.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = A(t);
      return y((n) => n.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = A(t);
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
      const n = we(e), i = A(t);
      return y(
        (s) => n ? s.getBlockTree(i) : s.getBlock(i)
      );
    },
    getPage(t, e) {
      we(e) && l("Unsupported");
      const n = A(t);
      return y((i) => i.getPage(n));
    },
    getBlockProperties(t) {
      const e = A(t);
      return y((n) => n.getBlockProperties(e));
    },
    insertBlock(t, e, n) {
      const i = A(t), s = J(e), r = Ft(n);
      return y((o) => o.insertBlock(i, s, r));
    },
    updateBlock(t, e, n = {}) {
      const i = A(t), s = J(e), r = S(n);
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
      const s = A(t), r = jt(e), o = S(n);
      return o === null && l("Invalid_request"), typeof o != "string" && typeof o != "number" && typeof o != "boolean" && l("Unsupported"), pn(i, ["reset", "entityId"], !0), y((c) => c.upsertBlockProperty(s, r, o));
    },
    removeBlockProperty(t, e) {
      const n = A(t), i = jt(e);
      return y((s) => s.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(t) {
      const e = A(t);
      return y((n) => n.getPageLinkedReferences(e));
    }
  }),
  DB: H({
    q: Se,
    datascriptQuery: Se
  }),
  state: kn,
  ui: b,
  useSettingsSchema(t) {
    if (!nt) return Promise.reject(new K("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && l("Invalid_request");
    const e = t.map((n) => {
      const i = S(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && l("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && l("Invalid_request"), i;
    });
    return y((n) => n.useSettingsSchema(e));
  },
  Settings: H({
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
      const n = S(e);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && l("Unsupported"), y((i) => i.updateSetting(t, n));
    }
  }),
  UI: H({
    registerPanel(t) {
      if (!nt) return Promise.reject(new K("Unsupported"));
      const e = S(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && l("Invalid_request"), (B(e.key) > 64 || B(e.title) > 128) && l("Resource_limit");
      const n = { key: e.key, title: e.title };
      return y((i) => i.registerSurface(n));
    },
    async setTree(t, e) {
      const n = wn(t), i = /* @__PURE__ */ new Map(), s = await ht(e, 0, [n], i);
      await y((r) => r.setUiTree(n, s)), ne(i);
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
      return Tt("key", t);
    }
  }),
  App: H({
    navigate(t) {
      return y((e) => e.navigate(Pe(t)));
    },
    openInSidebar(t) {
      return y((e) => e.openInSidebar(Pe(t)));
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
      return Ee("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return Ee("shortcut", t, e);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(t) {
      return Tt("settings", t);
    },
    onThemeModeChanged(t) {
      return Tt("theme", t);
    },
    onGraphChanged(t) {
      return Tt("graph", t);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. Shape is host-owned; unknown or missing keys
       must be tolerated by plugins. */
    async getHostInfo() {
      const t = S(await y((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && l("Invalid_request"), t;
    }
  }),
  Commands: H({
    registerEditorCommand(t, e) {
      if (!nt) return Promise.reject(new K("Unsupported"));
      typeof e != "function" && l("Invalid_request");
      const n = S(t);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((s) => {
        const r = s.codePointAt(0);
        return r < 32 || r >= 127 && r <= 159;
      })) && l("Invalid_request"), (B(n.key) > 64 || B(n.label) > 128) && l("Resource_limit");
      const i = { key: n.key, label: n.label };
      return y(
        (s) => s.registerEditorCommand(
          i,
          (r) => bt(r, async () => {
            const o = await e();
            return S(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: v });
Object.defineProperty(globalThis, "console", {
  value: H({
    log: (...t) => ct("info", t),
    info: (...t) => ct("info", t),
    warn: (...t) => ct("warn", t),
    error: (...t) => ct("error", t),
    debug: (...t) => ct("debug", t)
  })
});
async function bt(t, e) {
  mt && l("Invalid_request"), mt = t;
  try {
    const n = await e();
    for (; it.size; ) await Promise.all([...it]);
    return n;
  } finally {
    try {
      for (; Nt.length; ) {
        const n = Nt.shift();
        await y((i) => i.log(n.level, n.text));
      }
      Vt = 0;
    } finally {
      mt = null;
    }
  }
}
async function Ii(t) {
  if (nt && l("Invalid_request"), Yt) return [];
  nt = !0;
  try {
    return await bt(t, async () => {
      Ot = yn(await y((n) => n.getPluginInfo())), Yt = !0;
      const e = [];
      for (const n of Wt.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(Ot);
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
    for (const n of Wt.splice(0))
      n.reject(e);
    throw e;
  } finally {
    nt = !1;
  }
}
function In(t) {
  var e = 0, n = t.children, i = n && n.length;
  if (!i) e = 1;
  else for (; --i >= 0; ) e += n[i].value;
  t.value = e;
}
function Sn() {
  return this.eachAfter(In);
}
function An(t) {
  var e = this, n, i = [e], s, r, o;
  do
    for (n = i.reverse(), i = []; e = n.pop(); )
      if (t(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
        i.push(s[r]);
  while (i.length);
  return this;
}
function En(t) {
  for (var e = this, n = [e], i, s; e = n.pop(); )
    if (t(e), i = e.children, i) for (s = i.length - 1; s >= 0; --s)
      n.push(i[s]);
  return this;
}
function Pn(t) {
  for (var e = this, n = [e], i = [], s, r, o; e = n.pop(); )
    if (i.push(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
      n.push(s[r]);
  for (; e = i.pop(); )
    t(e);
  return this;
}
function $n(t) {
  return this.eachAfter(function(e) {
    for (var n = +t(e.data) || 0, i = e.children, s = i && i.length; --s >= 0; ) n += i[s].value;
    e.value = n;
  });
}
function qn(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function Cn(t) {
  for (var e = this, n = Mn(e, t), i = [e]; e !== n; )
    e = e.parent, i.push(e);
  for (var s = i.length; t !== n; )
    i.splice(s, 0, t), t = t.parent;
  return i;
}
function Mn(t, e) {
  if (t === e) return t;
  var n = t.ancestors(), i = e.ancestors(), s = null;
  for (t = n.pop(), e = i.pop(); t === e; )
    s = t, t = n.pop(), e = i.pop();
  return s;
}
function Tn() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function jn() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function On() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function Nn() {
  var t = this, e = [];
  return t.each(function(n) {
    n !== t && e.push({ source: n.parent, target: n });
  }), e;
}
function se(t, e) {
  var n = new Bt(t), i = +t.value && (n.value = t.value), s, r = [n], o, c, u, d;
  for (e == null && (e = zn); s = r.pop(); )
    if (i && (s.value = +s.data.value), (c = e(s.data)) && (d = c.length))
      for (s.children = new Array(d), u = d - 1; u >= 0; --u)
        r.push(o = s.children[u] = new Bt(c[u])), o.parent = s, o.depth = s.depth + 1;
  return n.eachBefore(Un);
}
function Bn() {
  return se(this).eachBefore(Rn);
}
function zn(t) {
  return t.children;
}
function Rn(t) {
  t.data = t.data.data;
}
function Un(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function Bt(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
Bt.prototype = se.prototype = {
  constructor: Bt,
  count: Sn,
  each: An,
  eachAfter: Pn,
  eachBefore: En,
  sum: $n,
  sort: qn,
  path: Cn,
  ancestors: Tn,
  descendants: jn,
  leaves: On,
  links: Nn,
  copy: Bn
};
const Xn = "2.1.2", Ln = {
  version: Xn
}, { version: Dn } = Ln, Fn = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function Le(t) {
  const e = Object.assign({}, Fn, t);
  function n(c) {
    const u = e[c];
    return typeof u == "function" ? u : () => u;
  }
  function i(c) {
    const u = o(r(), c, (d) => d.children);
    return u.update(), u.data;
  }
  function s() {
    const c = n("nodeSize"), u = n("spacing");
    return class Xe extends se.prototype.constructor {
      constructor(f) {
        super(f);
      }
      copy() {
        const f = o(this.constructor, this, (_) => _.children);
        return f.each((_) => _.data = _.data.data), f;
      }
      get size() {
        return c(this);
      }
      spacing(f) {
        return u(this, f);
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
        const f = this.ancestors();
        return f[f.length - 1];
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
          (f, _) => Xe.maxExtents(f, _.extents),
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
      static maxExtents(f, _) {
        return {
          top: Math.min(f.top, _.top),
          bottom: Math.max(f.bottom, _.bottom),
          left: Math.min(f.left, _.left),
          right: Math.max(f.right, _.right)
        };
      }
    };
  }
  function r() {
    const c = s(), u = n("nodeSize"), d = n("spacing");
    return class extends c {
      constructor(f) {
        super(f), Object.assign(this, {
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
      spacing(f) {
        return d(this.data, f.data);
      }
      get x() {
        return this.data.x;
      }
      set x(f) {
        this.data.x = f;
      }
      get y() {
        return this.data.y;
      }
      set y(f) {
        this.data.y = f;
      }
      update() {
        return De(this), Fe(this), this;
      }
    };
  }
  function o(c, u, d) {
    const f = (_, m) => {
      const w = new c(_);
      Object.assign(w, {
        parent: m,
        depth: m === null ? 0 : m.depth + 1,
        height: 0,
        length: 1
      });
      const E = d(_) || [];
      return w.children = E.length === 0 ? null : E.map((M) => f(M, w)), w.children && Object.assign(w, w.children.reduce(
        (M, j) => ({
          height: Math.max(M.height, j.height + 1),
          length: M.length + j.length
        }),
        w
      )), w;
    };
    return f(u, null);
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
      const d = typeof u > "u" ? e.children : u;
      return o(s(), c, d);
    },
    dump(c) {
      const u = n("nodeSize"), d = (f) => (_) => {
        const m = f + "  ", w = f + "    ", { x: E, y: M } = _, j = u(_), q = _.children || [], T = q.length === 0 ? " " : `,${m}children: [${w}${q.map(d(w)).join(w)}${m}],${f}`;
        return `{ size: [${j.join(", ")}],${m}x: ${E}, y: ${M}${T}},`;
      };
      return d(`
`)(c);
    }
  }), i;
}
Le.version = Dn;
const De = (t, e = 0) => (t.y = e, (t.children || []).reduce((n, i) => {
  const [s, r] = n;
  De(i, t.y + t.ySize);
  const o = (s === 0 ? i.lExt : i.rExt).bottom;
  s !== 0 && Hn(t, s, r);
  const c = ti(o, s, r);
  return [s + 1, c];
}, [0, null]), Gn(t), Jn(t), t), Fe = (t, e, n) => {
  typeof e > "u" && (e = -t.relX - t.prelim, n = 0);
  const i = e + t.relX;
  return t.relX = i + t.prelim - n, t.prelim = 0, t.x = n + t.relX, (t.children || []).forEach((s) => Fe(s, i, t.x)), t;
}, Gn = (t) => {
  (t.children || []).reduce((e, n) => {
    const [i, s] = e, r = i + n.shift, o = s + r + n.change;
    return n.relX += o, [r, o];
  }, [0, 0]);
}, Hn = (t, e, n) => {
  const i = t.children[e - 1], s = t.children[e];
  let r = i, o = i.relX, c = s, u = s.relX, d = !0;
  for (; r && c; ) {
    r.bottom > n.lowY && (n = n.next);
    const f = o + r.prelim - (u + c.prelim) + r.xSize / 2 + c.xSize / 2 + r.spacing(c);
    (f > 0 || f < 0 && d) && (u += f, Kn(s, f), Yn(t, e, n.index, f)), d = !1;
    const _ = r.bottom, m = c.bottom;
    _ <= m && (r = Vn(r), r && (o += r.relX)), _ >= m && (c = Wn(c), c && (u += c.relX));
  }
  !r && c ? Zn(t, e, c, u) : r && !c && Qn(t, e, r, o);
}, Kn = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, Yn = (t, e, n, i) => {
  const s = t.children[e], r = e - n;
  if (r > 1) {
    const o = i / r;
    t.children[n + 1].shift += o, s.shift -= o, s.change -= i - o;
  }
}, Wn = (t) => t.hasChildren ? t.firstChild : t.lThr, Vn = (t) => t.hasChildren ? t.lastChild : t.rThr, Zn = (t, e, n, i) => {
  const s = t.firstChild, r = s.lExt, o = t.children[e];
  r.lThr = n;
  const c = i - n.relX - s.lExtRelX;
  r.relX += c, r.prelim -= c, s.lExt = o.lExt, s.lExtRelX = o.lExtRelX;
}, Qn = (t, e, n, i) => {
  const s = t.children[e], r = s.rExt, o = t.children[e - 1];
  r.rThr = n;
  const c = i - n.relX - s.rExtRelX;
  r.relX += c, r.prelim -= c, s.rExt = o.rExt, s.rExtRelX = o.rExtRelX;
}, Jn = (t) => {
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
}, ti = (t, e, n) => {
  for (; n !== null && t >= n.lowY; )
    n = n.next;
  return {
    lowY: t,
    index: e,
    next: n
  };
}, yt = Math.PI, Qt = 2 * yt, et = 1e-6, ei = Qt - et;
function Ge(t) {
  this._ += t[0];
  for (let e = 1, n = t.length; e < n; ++e)
    this._ += arguments[e] + t[e];
}
function ni(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return Ge;
  const n = 10 ** e;
  return function(i) {
    this._ += i[0];
    for (let s = 1, r = i.length; s < r; ++s)
      this._ += Math.round(arguments[s] * n) / n + i[s];
  };
}
function He(t, e, n, i) {
  return t === n && e === i;
}
function ii(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return He;
  const n = 10 ** e, i = function(s) {
    return Math.round(s * n);
  };
  return function(s, r, o, c) {
    return i(s) === i(o) && i(r) === i(c);
  };
}
class si {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? Ge : ni(e), this._equal = e == null ? He : ii(e);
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
    let o = this._x1, c = this._y1, u = i - e, d = s - n, f = o - e, _ = c - n, m = f * f + _ * _;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = n}`;
    else if (m > et) if (!(Math.abs(_ * u - d * f) > et) || !r)
      this._append`L${this._x1 = e},${this._y1 = n}`;
    else {
      let w = i - o, E = s - c, M = u * u + d * d, j = w * w + E * E, q = Math.sqrt(M), T = Math.sqrt(m), st = r * Math.tan((yt - Math.acos((M + m - j) / (2 * q * T))) / 2), Y = st / T, rt = st / q;
      Math.abs(Y - 1) > et && this._append`L${e + Y * f},${n + Y * _}`, this._append`A${r},${r},0,0,${+(_ * w > f * E)},${this._x1 = e + rt * u},${this._y1 = n + rt * d}`;
    }
  }
  arc(e, n, i, s, r, o) {
    if (e = +e, n = +n, i = +i, o = !!o, i < 0) throw new Error(`negative radius: ${i}`);
    let c = i * Math.cos(s), u = i * Math.sin(s), d = e + c, f = n + u, _ = 1 ^ o, m = o ? s - r : r - s;
    if (this._x1 === null ? this._append`M${d},${f}` : (Math.abs(this._x1 - d) > et || Math.abs(this._y1 - f) > et) && this._append`L${d},${f}`, !!i) {
      if (m < 0 && (m = m % Qt + Qt), m > ei)
        this._append`A${i},${i},0,1,${_},${e - c},${n - u}A${i},${i},0,1,${_},${this._x1 = d},${this._y1 = f}`;
      else if (m > et) {
        const w = e + i * Math.cos(r), E = n + i * Math.sin(r);
        if (m >= yt && this._equal(d, f, w, E)) {
          m /= 2;
          let M = s + m;
          this._append`A${i},${i},0,${+(m >= yt)},${_},${e + i * Math.cos(M)},${n + i * Math.sin(M)}`;
        }
        this._append`A${i},${i},0,${+(m >= yt)},${_},${this._x1 = w},${this._y1 = E}`;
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
function Me(t) {
  return function() {
    return t;
  };
}
const Te = 1e-12;
function ri(t) {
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
  }, () => new si(e);
}
var oi = Array.prototype.slice;
function ai(t) {
  return t[0];
}
function li(t) {
  return t[1];
}
class ci {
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
function hi(t) {
  return new ci(t, !0);
}
function ui(t) {
  return t.source;
}
function fi(t) {
  return t.target;
}
function di(t) {
  let e = ui, n = fi, i = ai, s = li, r = null, o = null, c = ri(u);
  function u() {
    let d;
    const f = oi.call(arguments), _ = e.apply(this, f), m = n.apply(this, f);
    if (r == null && (o = t(d = c())), o.lineStart(), f[0] = _, o.point(+i.apply(this, f), +s.apply(this, f)), f[0] = m, o.point(+i.apply(this, f), +s.apply(this, f)), o.lineEnd(), d) return o = null, d + "" || null;
  }
  return u.source = function(d) {
    return arguments.length ? (e = d, u) : e;
  }, u.target = function(d) {
    return arguments.length ? (n = d, u) : n;
  }, u.x = function(d) {
    return arguments.length ? (i = typeof d == "function" ? d : Me(+d), u) : i;
  }, u.y = function(d) {
    return arguments.length ? (s = typeof d == "function" ? d : Me(+d), u) : s;
  }, u.context = function(d) {
    return arguments.length ? (d == null ? r = o = null : o = t(r = d), u) : r;
  }, u;
}
function _i() {
  return di(hi);
}
function zt() {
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
function re(t) {
  this._context = t;
}
re.prototype = {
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
function Ke(t, e) {
  this._basis = new re(t), this._beta = e;
}
Ke.prototype = {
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
    return e === 1 ? new re(i) : new Ke(i, e);
  }
  return n.beta = function(i) {
    return t(+i);
  }, n;
})(0.85);
function Rt(t, e, n) {
  t._context.bezierCurveTo(
    t._x1 + t._k * (t._x2 - t._x0),
    t._y1 + t._k * (t._y2 - t._y0),
    t._x2 + t._k * (t._x1 - e),
    t._y2 + t._k * (t._y1 - n),
    t._x2,
    t._y2
  );
}
function oe(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
oe.prototype = {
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
        Rt(this, this._x1, this._y1);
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
        Rt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new oe(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function ae(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
ae.prototype = {
  areaStart: zt,
  areaEnd: zt,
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
        Rt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new ae(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function le(t, e) {
  this._context = t, this._k = (1 - e) / 6;
}
le.prototype = {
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
        Rt(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return new le(i, e);
  }
  return n.tension = function(i) {
    return t(+i);
  }, n;
})(0);
function ce(t, e, n) {
  var i = t._x1, s = t._y1, r = t._x2, o = t._y2;
  if (t._l01_a > Te) {
    var c = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, u = 3 * t._l01_a * (t._l01_a + t._l12_a);
    i = (i * c - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / u, s = (s * c - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / u;
  }
  if (t._l23_a > Te) {
    var d = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, f = 3 * t._l23_a * (t._l23_a + t._l12_a);
    r = (r * d + t._x1 * t._l23_2a - e * t._l12_2a) / f, o = (o * d + t._y1 * t._l23_2a - n * t._l12_2a) / f;
  }
  t._context.bezierCurveTo(i, s, r, o, t._x2, t._y2);
}
function Ye(t, e) {
  this._context = t, this._alpha = e;
}
Ye.prototype = {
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
        ce(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Ye(i, e) : new oe(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function We(t, e) {
  this._context = t, this._alpha = e;
}
We.prototype = {
  areaStart: zt,
  areaEnd: zt,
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
        ce(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new We(i, e) : new ae(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Ve(t, e) {
  this._context = t, this._alpha = e;
}
Ve.prototype = {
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
        ce(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Ve(i, e) : new le(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Oe(t) {
  return t < 0 ? -1 : 1;
}
function Ne(t, e, n) {
  var i = t._x1 - t._x0, s = e - t._x1, r = (t._y1 - t._y0) / (i || s < 0 && -0), o = (n - t._y1) / (s || i < 0 && -0), c = (r * s + o * i) / (i + s);
  return (Oe(r) + Oe(o)) * Math.min(Math.abs(r), Math.abs(o), 0.5 * Math.abs(c)) || 0;
}
function Be(t, e) {
  var n = t._x1 - t._x0;
  return n ? (3 * (t._y1 - t._y0) / n - e) / 2 : e;
}
function Ht(t, e, n) {
  var i = t._x0, s = t._y0, r = t._x1, o = t._y1, c = (r - i) / 3;
  t._context.bezierCurveTo(i + c, s + c * e, r - c, o - c * n, r, o);
}
function Jt(t) {
  this._context = t;
}
Jt.prototype = {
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
        Ht(this, this._t0, Be(this, this._t0));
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
          this._point = 3, Ht(this, Be(this, n = Ne(this, t, e)), n);
          break;
        default:
          Ht(this, this._t0, n = Ne(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = n;
    }
  }
};
Object.create(Jt.prototype).point = function(t, e) {
  Jt.prototype.point.call(this, e, t);
};
const ze = [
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
], pi = [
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
], lt = [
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
], yi = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function gi(t) {
  const e = [...t.matchAll(yi)];
  if (e.length === 0) return t;
  let n = t;
  for (const i of e)
    try {
      const s = await v.Editor.getBlock(i[1]), r = s?.content ? he(s.content) : "[MISSING BLOCK]";
      n = n.split(i[0]).join(r);
    } catch {
      n = n.split(i[0]).join("[MISSING BLOCK]");
    }
  return n;
}
function he(t) {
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
function mi(t) {
  const e = t.content ?? "", n = t.properties;
  if (n) {
    for (const r of Object.keys(n))
      if (r.toLowerCase().indexOf("markmapdisplay") !== -1 && n[r] === "hidden")
        return !1;
  }
  if (e.startsWith(`---
`) || /---+/.test(e.trim())) return !1;
  const i = he(e).replace(/^[#\s]+/, "").trim(), s = Array.isArray(t.children) && t.children.length > 0;
  return i.length > 0 || s;
}
async function te(t, e = "r") {
  if (!mi(t)) return null;
  const n = await gi(t.content ?? ""), i = he(n).replace(/^[#\s]+/, "").trim(), s = t.collapsed === !0, r = [];
  if (!s && Array.isArray(t.children))
    for (let o = 0; o < t.children.length; o++) {
      const c = await te(t.children[o], `${e}.${o}`);
      c && r.push(c);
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
function bi(t) {
  return { width: Math.min(320, Math.max(40, t.length * 7.5 + 16)), height: 28 };
}
function xi(t, e, n) {
  const i = n[t];
  return i ? { width: i.width, height: i.height } : bi(e);
}
function Ze(t, e, n, i) {
  const { width: s, height: r } = xi(t.key, t.title, i);
  return {
    title: t.title,
    uuid: t.uuid,
    key: t.key,
    width: s,
    height: r,
    depth: e,
    branch: n,
    children: t.children.map(
      (o, c) => Ze(o, e + 1, e === 0 ? c : n, i)
    )
  };
}
const Kt = 12, Re = 60;
function vi(t) {
  const e = Le({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (c) => [c.data.height + Kt, c.data.width + Re],
    spacing: (c, u) => c.parent === u.parent ? 0 : Re / 2
  }), n = e.hierarchy(t);
  e(n);
  const i = [];
  let s = 1 / 0, r = -1 / 0, o = -1 / 0;
  return n.each((c) => {
    const u = c.y, d = c.x;
    i.push({ node: c.data, cx: u, cy: d }), s = Math.min(s, d - (c.data.height + Kt) / 2), r = Math.max(r, d + (c.data.height + Kt) / 2), o = Math.max(o, u + c.data.width);
  }), { nodes: i, width: o, height: r - s };
}
const ki = _i().x((t) => t[0]).y((t) => t[1]);
function wi(t, e, n, i) {
  const s = String(ki({ source: [t, e], target: [n, i] })), r = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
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
    c(lt[Math.floor(Math.random() * lt.length)].key);
  };
  v.Settings.get("markmapTheme").then(async (h) => {
    typeof h == "string" && lt.some((a) => a.key === h) ? (s.value = !0, i.value = h) : i.value = await r();
  }), v.App.onThemeModeChanged(() => {
    s.value || r().then((h) => {
      s.value || (i.value = h);
    });
  });
  const d = {}, f = v.state(0), _ = { offsetX: 0, offsetY: 0, scale: 1 }, m = v.state(0), w = v.state(null);
  let E = [], M = [], j = 0, q = 0, T = 0, st = 0;
  const Y = v.state(!1), rt = ["#000000", "#ff0000", "#ff8c00", "#ffd700", "#00a000", "#0000cd", "#8b00ff", "#8b4513"], z = v.state(!1);
  let ue = !0;
  try {
    b.canvas({ panEnabled: !0, children: [] });
  } catch {
    ue = !1;
  }
  const fe = v.state("draw"), xt = v.state(0), Qe = v.state(2), L = v.state([]), vt = [];
  let D = null, Ut = 0;
  const Je = (h) => {
    D && (Ut += 1, !(Ut < 6) && (Ut = 0, L.value = [...L.value]));
  }, de = (h, a = 0) => {
    let g = a;
    for (const x of h.children)
      g = Math.max(g, de(x, a + 1));
    return g;
  }, tn = () => {
    w.value = null, E = [], M = [], j = 0;
    const h = t.value;
    st = h ? de(h) : 0, T = st, q = T;
  }, ut = (h) => {
    t.value = h, tn();
  };
  async function _e() {
    e.value = !0;
    try {
      const h = await v.Editor.getCurrentBlock();
      if (h?.uuid) {
        const x = await v.Editor.getBlockTree(h.uuid), k = x ? await te(x) : null;
        ut(k), e.value = !1;
        return;
      }
      const a = await v.Editor.getCurrentPageBlocksTree(), g = [];
      for (const x of a ?? []) {
        const k = await te(x);
        k && g.push(k);
      }
      if (g.length === 0)
        ut(null);
      else if (g.length === 1)
        ut(g[0]);
      else {
        const x = await v.Editor.getCurrentPage();
        ut({
          title: x?.name ?? "page",
          uuid: null,
          key: "virtual-root",
          children: g
        });
      }
    } catch {
      ut(null);
    }
    e.value = !1;
  }
  const pe = async () => {
    await _e(), Xt();
  };
  await v.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    pe
  ), await v.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    pe
  ), v.App.onGraphChanged(() => _e());
  const ft = (h, a) => {
    if (h.key === a) return h;
    for (const g of h.children) {
      const x = ft(g, a);
      if (x) return x;
    }
    return null;
  }, dt = () => {
    const h = t.value;
    if (!h) return null;
    const a = w.value;
    return a ? ft(h, a) : h;
  }, ye = (h, a) => {
    a(h);
    for (const g of h.children) ye(g, a);
  }, ge = (h, a) => {
    ye(h, (g) => {
      delete a[g.key];
    });
  }, kt = (h) => {
    const a = { ...n.value };
    ge(h, a), n.value = a;
  }, wt = (h) => {
    _.scale = Math.min(4, Math.max(0.2, _.scale * h)), m.value += 1;
  }, It = 720, St = 480;
  let R = { width: 400, height: 200 };
  const me = () => Math.min(
    2,
    Math.max(0.2, Math.min(It / R.width, St / R.height))
  ), Xt = () => {
    const h = me();
    _.scale = h, _.offsetX = Math.max(8, (It - R.width * h) / 2), _.offsetY = Math.max(8, (St - R.height * h) / 2), m.value += 1;
  }, be = (h) => {
    const a = me(), g = R.width >= R.height;
    _.scale = a, g ? (_.offsetX = h === "start" ? 8 : Math.max(8, It - R.width * a - 8), _.offsetY = Math.max(8, (St - R.height * a) / 2)) : (_.offsetX = Math.max(8, (It - R.width * a) / 2), _.offsetY = h === "start" ? 8 : Math.max(8, St - R.height * a - 8)), m.value += 1;
  }, At = (h) => {
    const a = dt();
    if (!a) return;
    const g = { ...n.value };
    ge(a, g);
    const x = (k, U) => {
      U >= h && k.children.length > 0 && (g[k.key] = !0);
      for (const V of k.children) x(V, U + 1);
    };
    x(a, 0), n.value = g;
  }, en = (h) => {
    q = Math.max(0, h), At(q);
  }, nn = () => {
    const h = dt();
    if (!h) return;
    const a = { ...n.value }, g = (x) => {
      if (a[x.key] === !0 && x.children.length > 0)
        return delete a[x.key], !0;
      for (const k of x.children)
        if (g(k)) return !0;
      return !1;
    };
    g(h) && (n.value = a);
  }, sn = () => {
    const h = dt();
    if (!h) return;
    const a = { ...n.value }, g = (x) => {
      for (let k = x.children.length - 1; k >= 0; k--)
        if (g(x.children[k])) return !0;
      return x.children.length > 0 && a[x.key] !== !0 ? (a[x.key] = !0, !0) : !1;
    };
    g(h) && (n.value = a);
  }, rn = () => {
    const h = dt();
    if (!h || h.children.length === 0) return;
    E.push(h.key), M.push(j), j = 0;
    const a = h.children[j];
    w.value = a.key, kt(a), T = Math.max(0, T - 1), q = T;
  }, on = () => {
    if (E.length === 0 || !t.value) return;
    const h = E.pop();
    j = M.pop() ?? 0;
    const a = ft(t.value, h);
    a && (w.value = a.key, kt(a), T += 1, q = T);
  }, xe = (h) => {
    const a = t.value, g = E[E.length - 1];
    if (!a || !g) return;
    const x = ft(a, g), k = x?.children[j + h];
    !x || !k || (j += h, w.value = k.key);
  }, an = () => {
    const h = t.value;
    h && (w.value = null, E = [], M = [], j = 0, kt(h), T = st, q = T);
  }, ln = (h) => {
    const a = h.points;
    if (a.length < 2) return [];
    const [g, x] = a[0], [k, U] = a[a.length - 1], V = (P, $) => [P - g, $ - x];
    if (h.mode === "draw") {
      const P = [{ type: "move", x: 0, y: 0 }];
      for (let $ = 1; $ < a.length; $++) {
        const [F, G] = V(a[$][0], a[$][1]);
        P.push({ type: "line", x: F, y: G });
      }
      return P;
    }
    if (h.mode === "line" || h.mode === "arrow") {
      const [P, $] = V(k, U), F = [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: P, y: $ }
      ];
      if (h.mode === "arrow") {
        const G = Math.hypot(P, $) || 1, $t = P / G, qt = $ / G, Ct = Math.min(14, G / 2) + h.width;
        for (const Mt of [1, -1]) {
          const at = 30 * Math.PI / 180 * Mt, p = $t * Math.cos(at) - qt * Math.sin(at), I = $t * Math.sin(at) + qt * Math.cos(at);
          F.push({ type: "move", x: P, y: $ }), F.push({ type: "line", x: P - p * Ct, y: $ - I * Ct });
        }
      }
      return F;
    }
    const [ot, W] = V(k, U);
    if (h.mode === "rectangle")
      return [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: ot, y: 0 },
        { type: "line", x: ot, y: W },
        { type: "line", x: 0, y: W },
        { type: "line", x: 0, y: 0 }
      ];
    const Et = [], Lt = ot / 2, Dt = W / 2, Pt = Math.abs(ot) / 2, _t = Math.abs(W) / 2, Z = 32;
    for (let P = 0; P <= Z; P++) {
      const $ = P / Z * Math.PI * 2, F = Lt + Pt * Math.cos($), G = Dt + _t * Math.sin($);
      Et.push({ type: P === 0 ? "move" : "line", x: F, y: G });
    }
    return Et;
  }, cn = (h) => {
    if (!z.value) return;
    const a = h;
    !a || typeof a.x != "number" || typeof a.y != "number" || (a.type === "down" ? (D = {
      mode: fe.value,
      color: rt[xt.value % rt.length],
      width: Qe.value,
      points: [[a.x, a.y]]
    }, vt.length = 0) : a.type === "move" && D ? (D.points.push([a.x, a.y]), Je()) : (a.type === "up" || a.type === "cancel") && D && (D.points.push([a.x, a.y]), L.value = [...L.value, D], D = null));
  };
  v.UI.onKey((h) => {
    const a = h.key, g = h.ctrl || h.meta;
    if (g && a === "p") {
      z.value = !z.value;
      return;
    }
    if (z.value && g && !h.alt && a >= "1" && a <= "8" && a.length === 1) {
      xt.value = Number(a) - 1;
      return;
    }
    if (z.value && g && a === "z") {
      if (h.shift) {
        const k = vt.pop();
        k && (L.value = [...L.value, k]);
      } else {
        const k = [...L.value], U = k.pop();
        U && (vt.push(U), L.value = k);
      }
      return;
    }
    const x = a === "?" || h.shift && a === "/";
    if (g && a === "b") {
      o();
      return;
    }
    if (g && (a === "[" || h.code === "BracketLeft")) {
      v.App.navigateBack();
      return;
    }
    if (g && (a === "]" || h.code === "BracketRight")) {
      v.App.navigateForward();
      return;
    }
    if (!(g || h.alt) && !(Y.value && !x && a !== "q" && a !== "Escape" && a !== "." && a !== ",")) {
      if (z.value) {
        const k = {
          d: "draw",
          f: "line",
          t: "ellipse",
          r: "rectangle",
          a: "arrow"
        };
        if (a === "c") {
          L.value = [], vt.length = 0;
          return;
        }
        if (k[a]) {
          fe.value = k[a];
          return;
        }
      }
      if (x)
        Y.value = !Y.value;
      else if (a === "q")
        v.UI.setPopupVisible("main", !1);
      else if (a !== "Escape") if (a === "`")
        u();
      else if (a === "-")
        wt(0.8);
      else if (a === "=")
        wt(1.25);
      else if (a === " ")
        h.shift ? be("start") : Xt();
      else if (a === "G" && h.shift)
        be("end");
      else if (a === "0")
        q = 0, At(0);
      else if (a >= "1" && a <= "5" && a.length === 1)
        en(Number(a));
      else if (a === "9") {
        const k = dt();
        k && kt(k), q = T;
      } else a === "h" && !h.shift ? (q > 0 && (q -= 1), At(q)) : a === "l" && !h.shift ? (q < T && (q += 1), At(q)) : a === "j" && !h.shift ? nn() : a === "k" && !h.shift ? sn() : a === "p" ? xe(-1) : a === "n" ? xe(1) : a === "b" ? on() : a === "." ? rn() : a === "," ? an() : a === "ArrowLeft" || a === "H" && h.shift ? (_.offsetX += 100, m.value += 1) : a === "ArrowRight" || a === "L" && h.shift ? (_.offsetX -= 100, m.value += 1) : a === "ArrowUp" || a === "K" && h.shift ? (_.offsetY += 100, m.value += 1) : (a === "ArrowDown" || a === "J" && h.shift) && (_.offsetY -= 100, m.value += 1);
    }
  }), await v.UI.popup({ key: "main", title: "Markmap", width: 0.92, height: 0.9 }, () => {
    const h = t.value;
    if (!h)
      return b.column({ gap: 8, padding: 12 }, [
        b.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    m.value;
    const a = lt.find((p) => p.key === i.value) ?? lt[0], g = n.value, x = w.value ? ft(h, w.value) ?? h : h, k = /* @__PURE__ */ new Map(), U = (p) => {
      k.set(p.key, p.children.length);
      for (const I of p.children) U(I);
    };
    U(x);
    const V = (p) => ({
      ...p,
      children: g[p.key] ? [] : p.children.map(V)
    });
    f.value;
    const ot = Ze(V(x), 0, 0, d), { nodes: W, width: Et, height: Lt } = vi(ot);
    R = { width: Math.max(80, Et), height: Math.max(60, Lt) };
    const Dt = /* @__PURE__ */ new Map(), Pt = /* @__PURE__ */ new Map();
    for (const p of W) {
      Dt.set(p.node, p);
      for (const I of p.node.children)
        W.find((tt) => tt.node === I) && Pt.set(I, p);
    }
    let _t = 1 / 0;
    for (const p of W) _t = Math.min(_t, p.cy - p.node.height / 2);
    const Z = -_t + 8, P = 8, $ = [];
    for (const p of W) {
      const I = ze[p.node.branch % ze.length];
      p.cx + P, p.cy + Z;
      const X = Pt.get(p.node);
      if (X) {
        const O = X.cx + P + X.node.width, Q = X.cy + Z, pt = p.cx + P, hn = p.cy + Z, ve = wi(O, Q, pt, hn);
        ve.length > 0 && $.push(
          b.path({
            key: `edge-${p.cx}-${p.cy}`,
            x: O,
            y: Q,
            commands: ve,
            stroke: I,
            strokeWidth: 1.5
          })
        );
      }
      if ($.push(
        b.positioned({
          key: `node-${p.node.key}`,
          x: p.cx + P,
          y: p.cy + Z - p.node.height / 2,
          measure: !0,
          child: b.button({
            label: p.node.title,
            variant: "ghost",
            children: [b.text({
              content: p.node.title,
              color: a.fg,
              size: 13
            })],
            onPress: () => {
              p.node.uuid && v.App.navigate({ kind: "block", uuid: p.node.uuid });
            }
          })
        })
      ), (k.get(p.node.key) || 0) > 0) {
        const O = p.node.key, Q = g[O] === !0;
        $.push(
          b.positioned({
            key: `toggle-${O}`,
            x: p.cx + P + p.node.width + 2,
            y: p.cy + Z - 9,
            child: b.button({
              label: Q ? "●" : "○",
              variant: "ghost",
              onPress: () => {
                n.value = { ...n.value, [O]: !Q };
              }
            })
          })
        );
      }
    }
    const F = L.value, G = D ? [...F, D] : F;
    for (let p = 0; p < G.length; p++) {
      const I = G[p], X = ln(I);
      X.length === 0 || I.points.length === 0 || $.push(
        b.path({
          key: `pen-${p}-${I.points.length}`,
          x: I.points[0][0],
          y: I.points[0][1],
          commands: X,
          stroke: I.color,
          strokeWidth: I.width
        })
      );
    }
    const $t = lt.map(
      (p) => b.button({
        label: "",
        variant: "ghost",
        children: [b.text({ content: "●", color: p.bg, size: 14 })],
        onPress: () => c(p.key)
      })
    ), qt = b.column({ gap: 0, padding: 2, background: a.bg }, [
      ...$t,
      b.button({
        label: "",
        variant: "ghost",
        children: [b.text({ content: "🎲", color: a.fg, size: 12 })],
        onPress: () => u()
      })
    ]), Ct = b.row({ gap: 2, padding: 4, background: a.bg }, [
      b.button({
        label: "",
        variant: "ghost",
        children: [b.text({ content: "−", color: a.fg, size: 14 })],
        onPress: () => wt(1 / 1.25)
      }),
      b.button({
        label: "",
        variant: "ghost",
        children: [b.text({ content: "+", color: a.fg, size: 14 })],
        onPress: () => wt(1.25)
      }),
      b.button({
        label: "",
        variant: "ghost",
        children: [b.text({ content: "⤢", color: a.fg, size: 14 })],
        onPress: () => Xt()
      }),
      b.button({
        label: "",
        variant: "ghost",
        children: [b.text({ content: "✏", color: z.value ? "#d62728" : a.fg, size: 14 })],
        onPress: () => {
          z.value = !z.value;
        }
      }),
      ...z.value ? rt.map(
        (p, I) => b.button({
          label: "",
          variant: "ghost",
          children: [b.text({
            content: "●",
            color: p,
            size: I === xt.value ? 16 : 11
          })],
          onPress: () => {
            xt.value = I;
          }
        })
      ) : []
    ]), Mt = {
      children: $,
      background: a.bg,
      offsetX: _.offsetX,
      offsetY: _.offsetY,
      scale: _.scale,
      onPointer: cn,
      onMeasure: (p) => {
        const I = p;
        if (!I || typeof I != "object" || !I.measurements) return;
        let X = !1;
        for (const tt of Object.keys(I.measurements)) {
          const O = I.measurements[tt];
          if (!O || typeof O.width != "number") continue;
          const Q = tt.startsWith("node-") ? tt.slice(5) : tt, pt = d[Q];
          (!pt || Math.abs(pt.width - O.width) > 0.5 || Math.abs(pt.height - O.height) > 0.5) && (d[Q] = { width: O.width, height: O.height }, X = !0);
        }
        X && (f.value += 1);
      },
      onViewport: (p) => {
        const I = p;
        I && typeof I.offsetX == "number" && (_.offsetX = I.offsetX, _.offsetY = I.offsetY ?? _.offsetY, _.scale = I.scale ?? _.scale);
      }
    };
    ue && (Mt.panEnabled = !z.value);
    const at = b.scroll(
      b.column({ gap: 6, padding: 12, background: a.bg }, [
        b.row({ gap: 8 }, [
          b.text({ content: "Key bindings", color: a.fg, size: 18 }),
          b.button({
            label: "Close help",
            variant: "ghost",
            children: [b.text({ content: "×", color: a.fg, size: 16 })],
            onPress: () => {
              Y.value = !1;
            }
          })
        ]),
        b.text({
          content: "Using shortcuts, you can fine-grained control the mindmap.",
          color: a.fg,
          size: 12
        }),
        ...pi.map(
          ([p, I]) => b.row({ gap: 12 }, [
            b.text({ content: p, color: a.fg, size: 12 }),
            b.text({ content: I, color: a.fg, size: 12 })
          ])
        )
      ])
    );
    return b.row({ background: a.bg }, [
      qt,
      b.column({ background: a.bg }, [
        Ct,
        Y.value ? at : b.scroll(b.canvas(Mt))
      ])
    ]);
  });
});
export {
  Ii as run
};
