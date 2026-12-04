const ae = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write"
];
class H extends Error {
  constructor(e) {
    super(e), this.code = e, this.name = "PluginError";
  }
}
const Fe = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function l(t) {
  throw new H(t);
}
function z(t) {
  let e = 0;
  for (const n of t) {
    const i = n.codePointAt(0);
    i >= 55296 && i <= 57343 && l("Invalid_request"), e += i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
  }
  return e;
}
function w(t) {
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
    const u = Array.isArray(o), d = Object.getPrototypeOf(o);
    (u ? d !== Array.prototype : d !== Object.prototype && d !== null) && l("Invalid_request"), i.add(o);
    try {
      const h = Object.getOwnPropertyDescriptors(o);
      if (Reflect.ownKeys(h).some((b) => typeof b != "string") && l("Invalid_request"), u)
        return o.length > 4096 && l("Resource_limit"), Object.keys(h).length !== o.length + 1 && l("Invalid_request"), Array.from({ length: o.length }, (b, I) => {
          const C = h[String(I)];
          return (!C || !("value" in C)) && l("Invalid_request"), r(C.value, a + 1);
        });
      const m = /* @__PURE__ */ Object.create(null);
      for (const b of Object.keys(h)) {
        const I = h[b];
        "value" in I || l("Invalid_request"), m[s(b)] = r(I.value, a + 1);
      }
      return m;
    } finally {
      i.delete(o);
    }
  }
  return r(t, 0);
}
function E(t) {
  if (typeof t == "number")
    return (!Number.isInteger(t) || t <= 0 || t > 2147483647) && l("Invalid_request"), t;
  if (typeof t == "string")
    return w(t), t.length || l("Invalid_request"), t;
  const e = w(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 1 || typeof e.uuid != "string") && l("Invalid_request"), { uuid: e.uuid };
}
function le(t) {
  if (t === void 0) return !1;
  const e = w(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "includeChildren") || "includeChildren" in e && typeof e.includeChildren != "boolean") && l("Invalid_request"), e.includeChildren === !0;
}
function He(t) {
  typeof t != "string" && l("Invalid_request"), w(t);
  const e = t.startsWith(":") ? t.slice(1) : t;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(e) || l("Invalid_request"), e;
}
function F(t) {
  return new Proxy(Object.freeze(t), {
    get(e, n, i) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(e, n) && l("Unsupported"), Reflect.get(e, n, i);
    }
  });
}
function Tt(t) {
  const e = w(t === void 0 ? {} : t);
  (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
  for (const [n, i] of Object.entries(e))
    ["properties", "schema", "autoOrderedList"].includes(n) && l("Unsupported"), n === "customUUID" ? (typeof i != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      i
    )) && l("Invalid_request") : (!["before", "sibling", "start", "end"].includes(n) || typeof i != "boolean") && l("Invalid_request");
  return (e.start && e.end || (e.before || e.sibling) && (e.start || e.end)) && l("Invalid_request"), e;
}
function dt(t, e = !1) {
  const n = w(t);
  (!n || typeof n != "object" || Array.isArray(n)) && l("Invalid_request");
  const i = Object.entries(n);
  i.length > 32 && l("Resource_limit");
  for (const [s, r] of i)
    St(s), r === null ? e || l("Invalid_request") : typeof r != "string" && typeof r != "number" && typeof r != "boolean" && l("Unsupported");
  return Object.fromEntries(i);
}
function Ye(t) {
  const e = w(t);
  (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
  for (const [n, i] of Object.entries(e))
    (n === "uuid" || n === "customUUID") && l("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof i != "boolean") && l("Invalid_request"), n === "keepUUID" && i && l("Unsupported");
  return { before: e.before === !0, sibling: e.sibling === !0 };
}
function We(t) {
  const e = w(t);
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
function ce(t) {
  const e = w(t);
  return (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).some((n) => n !== "properties")) && l("Invalid_request"), dt("properties" in e ? e.properties : {});
}
function St(t) {
  return (typeof t != "string" || !t.length || !/^[a-zA-Z0-9_-]+$/.test(t)) && l("Invalid_request"), z(t) > 64 && l("Resource_limit"), t;
}
function Q(t) {
  return typeof t != "string" && l("Invalid_request"), w(t);
}
function Ve(t, e, n = !1) {
  if (t === void 0) return;
  const i = w(t);
  (!i || typeof i != "object" || Array.isArray(i)) && l("Invalid_request");
  for (const [s, r] of Object.entries(i))
    e.includes(s) || l("Invalid_request"), n && typeof r != "boolean" && l("Invalid_request"), (!n || r !== !1) && l("Unsupported");
}
function Ke(t) {
  const e = t.grantedCapabilities;
  return Array.isArray(e) || l("Unsupported"), (typeof t.id != "string" || t.runtime !== "quickjs" || e.length > ae.length || e.some((n) => !ae.includes(n)) || new Set(e).size !== e.length) && l("Invalid_request"), F({
    id: t.id,
    runtime: t.runtime,
    grantedCapabilities: Object.freeze([...e])
  });
}
let _t = null, Et = null, Ut = !1, nt = !1;
const it = /* @__PURE__ */ new Set(), Xt = [], At = [];
let Dt = 0;
function Yt(t) {
  return it.add(t), Promise.prototype.then.call(
    t,
    () => it.delete(t),
    () => it.delete(t)
  ), t;
}
class Ze extends Promise {
  then(e, n) {
    return Yt(super.then(e, n));
  }
}
function p(t) {
  if (!_t) return Promise.reject(new H("Invalid_request"));
  const e = t(_t).catch((n) => {
    throw typeof n == "string" && Fe.has(n) ? new H(n) : n;
  });
  return Yt(e);
}
function Qe(t) {
  return t !== void 0 && typeof t != "function" ? Promise.reject(new H("Unsupported")) : Ut ? t === void 0 ? Promise.resolve() : Promise.reject(new H("Unsupported")) : new Ze(
    (e, n) => Xt.push({ callback: t, resolve: e, reject: n })
  );
}
function ot(t, e) {
  const n = e.map((i) => {
    if (i instanceof Error) {
      const s = Object.getOwnPropertyDescriptor(i, "message");
      return s ? ((!("value" in s) || typeof s.value != "string") && l("Invalid_request"), s.value) : "Error";
    }
    return typeof i == "string" ? i : JSON.stringify(w(i));
  }).join(" ");
  Dt += z(n), (Dt > 8192 || At.length >= 32) && l("Resource_limit"), At.push({ level: t, text: n });
}
function ue(t, ...e) {
  (typeof t != "string" || !t.length) && l("Invalid_request");
  const n = w({ query: t, inputs: e });
  return p(
    (i) => i.datascriptQuery(n.query, n.inputs)
  );
}
const Se = /* @__PURE__ */ new Map(), he = /* @__PURE__ */ new Map();
function Je(t) {
  return p(
    (e) => e.allocateCallback(
      (n, i) => pt(n, async () => (await t(i ?? null), []))
    )
  ).then((e) => ((!e || typeof e != "object" || typeof e.slot != "number" || !Number.isInteger(e.slot) || e.slot < 1) && l("Invalid_request"), e.slot));
}
function tn(t, e, n) {
  n.set(t, e);
  let i = he.get(t);
  return i || (i = Je((s) => {
    const r = Se.get(t);
    if (r) return r(s);
  }), he.set(t, i)), i;
}
function Wt(t) {
  for (const [e, n] of t) Se.set(e, n);
}
async function at(t, e, n, i) {
  if (e > 64 && l("Resource_limit"), t !== null && typeof t == "object" && Vt.has(t))
    return at(t.value, e, n, i);
  if (typeof t == "function")
    return { slot: await tn(n.join("/"), t, i) };
  if (t === null || typeof t == "boolean") return t;
  if (typeof t == "string")
    return z(t) > 65536 && l("Resource_limit"), t;
  if (typeof t == "number")
    return Number.isFinite(t) || l("Invalid_request"), t;
  if (Array.isArray(t)) {
    t.length > 512 && l("Resource_limit");
    const s = [];
    for (let r = 0; r < t.length; r++)
      s.push(await at(t[r], e + 1, [...n, String(r)], i));
    return s;
  }
  if (typeof t == "object") {
    const s = Object.getPrototypeOf(t);
    s !== Object.prototype && s !== null && l("Invalid_request");
    const r = /* @__PURE__ */ Object.create(null);
    for (const o of Object.keys(t))
      z(o) > 128 && l("Resource_limit"), r[o] = await at(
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
function en() {
  if (Bt || Lt.size === 0) return;
  Bt = !0;
  const t = Promise.resolve().then(async () => {
    Bt = !1;
    for (const [e, n] of Lt)
      try {
        const i = /* @__PURE__ */ new Map(), s = await at(await n(), 0, [e], i);
        await p((r) => r.setUiTree(e, s)), Wt(i);
      } catch (i) {
        if (i instanceof H && i.code === "Invalid_request")
          return;
        ot("error", [
          i instanceof Error ? i : String(i)
        ]);
      }
  });
  Yt(t);
}
const Vt = /* @__PURE__ */ new WeakSet();
function nn(t) {
  let e = t;
  const n = {
    get value() {
      return e;
    },
    set value(i) {
      Object.is(i, e) || (e = i, en());
    }
  };
  return Vt.add(n), n;
}
function sn(t) {
  return (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && l("Invalid_request"), z(t) > 64 && l("Resource_limit"), t;
}
function B(t, e, n) {
  for (const i of Object.keys(t))
    e.includes(i) || l("Invalid_request");
  typeof n != "string" && l("Invalid_request");
}
function q(t, e) {
  return Object.freeze({ type: t, ...e });
}
const v = F({
  text(t) {
    return typeof t == "string" ? q("text", { content: t }) : (B(t, ["content", "size", "weight", "color", "mono", "align"], "text"), q("text", t));
  },
  button(t) {
    return B(t, ["label", "onPress", "variant", "icon", "children"], "button"), typeof t.onPress != "function" && l("Invalid_request"), typeof t.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(t.variant) && l("Invalid_request"), q("button", t);
  },
  input(t) {
    return B(t, ["value", "placeholder", "onChange", "onSubmit"], "input"), typeof t.onChange != "function" && l("Invalid_request"), q("text-input", t);
  },
  checkbox(t) {
    return B(t, ["checked", "label", "onToggle"], "checkbox"), typeof t.onToggle != "function" && l("Invalid_request"), q("checkbox", t);
  },
  link(t) {
    return B(t, ["label", "url"], "link"), q("link", t);
  },
  column(t, e) {
    return Array.isArray(t) ? q("column", { children: t }) : (B(t, ["gap", "padding", "cross", "background", "children"], "column"), q("column", { ...t, children: e ?? t.children }));
  },
  row(t, e) {
    return Array.isArray(t) ? q("row", { children: t }) : (B(t, ["gap", "padding", "cross", "background", "children"], "row"), q("row", { ...t, children: e ?? t.children }));
  },
  grid(t, e) {
    if (Array.isArray(t)) return q("grid", { columns: 1, children: t });
    B(t, ["columns", "gap", "padding", "children"], "grid");
    const n = t.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Vt.has(n)) && l("Invalid_request"), q("grid", { ...t, children: e ?? t.children });
  },
  scroll(t) {
    return q("scroll", { child: t });
  },
  divider() {
    return q("divider", {});
  },
  spacer(t) {
    return q("spacer", t === void 0 ? {} : { size: t });
  },
  progress(t) {
    return q("progress", { value: t });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(t, e) {
    return Array.isArray(t) ? q("canvas", { children: t }) : (B(t, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onViewport", "onMeasure"], "canvas"), (t.onViewport !== void 0 && typeof t.onViewport != "function" || t.onPointer !== void 0 && typeof t.onPointer != "function" || t.onMeasure !== void 0 && typeof t.onMeasure != "function" || t.panEnabled !== void 0 && typeof t.panEnabled != "boolean") && l("Invalid_request"), q("canvas", {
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
    return B(t, ["uuid", "editable"], "block"), q("block", t);
  }
});
function fe(t, e, n) {
  if (!nt) return Promise.reject(new H("Unsupported"));
  typeof n != "function" && l("Invalid_request");
  const i = w(e);
  (!i || typeof i.key != "string" || typeof i.label != "string" || !i.key.length || !i.label.length || i.key.length > 64 || i.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(i.key)) && l("Invalid_request"), t === "shortcut" && typeof i.binding != "string" && l("Invalid_request");
  const s = {
    kind: t,
    key: i.key,
    label: i.label
  };
  return typeof i.icon == "string" && (s.icon = i.icon), typeof i.binding == "string" && (s.binding = i.binding), p(
    (r) => r.registerChrome(
      w(s),
      (o) => pt(o, async () => (await n(), []))
    )
  );
}
function de(t) {
  const e = w(t);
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
const _e = {
  settings: [],
  theme: [],
  graph: [],
  key: []
}, pe = { settings: !1, theme: !1, graph: !1, key: !1 };
function It(t, e) {
  return typeof e != "function" && l("Invalid_request"), _e[t].push(e), pe[t] ? Promise.resolve() : p(
    (n) => n.subscribeEvent(
      t,
      (i, s) => pt(i, async () => {
        const r = w(s);
        for (const o of _e[t]) await o(r);
        return [];
      })
    )
  ).then(() => {
    pe[t] = !0;
  });
}
async function ye(t, e, n) {
  typeof n != "function" && l("Invalid_request");
  const i = w(e), s = ["key", "title", "width", "height"];
  (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).some((d) => !s.includes(d)) || typeof i.key != "string" || typeof i.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !i.title.length || i.width !== void 0 && (typeof i.width != "number" || i.width <= 0 || i.width > 1) || i.height !== void 0 && (typeof i.height != "number" || i.height <= 0 || i.height > 1)) && l("Invalid_request"), (z(i.key) > 64 || z(i.title) > 128) && l("Resource_limit");
  const r = i.key, o = { key: r, title: i.title, kind: t };
  typeof i.width == "number" && (o.width = i.width), typeof i.height == "number" && (o.height = i.height), await p((d) => d.registerSurface(o)), Lt.set(r, n);
  const a = /* @__PURE__ */ new Map(), u = await at(await n(), 0, [r], a);
  await p((d) => d.setUiTree(r, u)), Wt(a);
}
const k = F({
  ready: Qe,
  get baseInfo() {
    return Et || l("Invalid_request"), Et;
  },
  Editor: F({
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(t) {
      (t === null || typeof t != "object") && l("Invalid_request");
      const e = { enabled: t.enabled !== !1 };
      typeof t.width == "number" && (e.width = t.width), typeof t.color == "string" && (e.color = t.color), await p((n) => n.setBulletThreading(e));
    },
    insertBatchBlock(t, e, n = {}) {
      const i = E(t), s = We(e), r = Ye(n);
      return p((o) => o.insertBatchBlock(i, s, r));
    },
    prependBlockInPage(t, e, n = {}) {
      const i = E(t), s = Q(e), r = ce(n);
      return p(
        (o) => o.insertPageBlock(i, s, "prepend", r)
      );
    },
    appendBlockInPage(t, e, n = {}) {
      const i = E(t), s = Q(e), r = ce(n);
      return p(
        (o) => o.insertPageBlock(i, s, "append", r)
      );
    },
    patchBlockProperties(t, e) {
      const n = E(t), i = dt(e, !0);
      return p((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    setBlockProperties(t, e) {
      const n = E(t), i = dt(e);
      return p((s) => s.patchBlockProperties(n, i)).then(
        () => {
        }
      );
    },
    createBlock(t, e, n = {}) {
      const i = E(t), s = Q(e), r = w(n);
      (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request");
      const { properties: o = {}, ...a } = r, u = dt(o), d = Tt(a);
      return p(
        (h) => h.createBlockWithProperties(i, s, d, u)
      );
    },
    getCurrentPageBlocksTree() {
      return p((t) => t.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return p((t) => t.getSelectedBlocks());
    },
    getBlockProperty(t, e) {
      const n = E(t), i = He(e);
      return p((s) => s.getBlockProperty(n, i));
    },
    getPageProperties(t) {
      const e = E(t);
      return p((n) => n.getPageProperties(e));
    },
    getTodayPage() {
      return p((t) => t.getTodayPage());
    },
    getAllPages(...t) {
      return t.length !== 0 && l("Unsupported"), p((e) => e.getAllPages());
    },
    getPageBlocksTree(t) {
      const e = E(t);
      return p((n) => n.getPageBlocksTree(e));
    },
    getBlockChildren(t) {
      const e = E(t);
      return p((n) => n.getBlockChildren(e));
    },
    removeBlock(t) {
      const e = E(t);
      return p((n) => n.removeBlock(e));
    },
    moveBlock(t, e, n = {}) {
      const i = E(t), s = E(e), r = w(n);
      return (!r || typeof r != "object" || Array.isArray(r) || Object.entries(r).some(
        ([o, a]) => !["before", "children"].includes(o) || typeof a != "boolean"
      ) || r.before && r.children) && l("Invalid_request"), p((o) => o.moveBlock(i, s, r));
    },
    createPage(t, e, n = {}) {
      const i = Q(t), s = w(n);
      if (i.trim() || l("Invalid_request"), e !== void 0) {
        const r = w(e);
        (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request"), Object.keys(r).length && l("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && l("Invalid_request");
      for (const [r, o] of Object.entries(s))
        r === "customUUID" ? (typeof o != "string" && l("Invalid_request"), Tt({ customUUID: o })) : r === "redirect" ? o !== !1 && l("Unsupported") : ["journal", "class", "schema"].includes(r) ? l("Unsupported") : l("Invalid_request");
      return p((r) => r.createPage(i, s));
    },
    renamePage(t, e) {
      const n = E(t), i = Q(e);
      return i.trim() || l("Invalid_request"), p((s) => s.renamePage(n, i));
    },
    deletePage(t) {
      const e = E(t);
      return p((n) => n.deletePage(e));
    },
    getPreviousSiblingBlock(t) {
      const e = E(t);
      return p((n) => n.getSiblingBlock("previous", e));
    },
    getNextSiblingBlock(t) {
      const e = E(t);
      return p((n) => n.getSiblingBlock("next", e));
    },
    async checkEditing() {
      return (await p((t) => t.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await p((t) => t.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => p((t) => t.getCurrentBlock()),
    getCurrentPage: () => p((t) => t.getCurrentPage()),
    getBlock(t, e) {
      const n = le(e), i = E(t);
      return p(
        (s) => n ? s.getBlockTree(i) : s.getBlock(i)
      );
    },
    getPage(t, e) {
      le(e) && l("Unsupported");
      const n = E(t);
      return p((i) => i.getPage(n));
    },
    getBlockProperties(t) {
      const e = E(t);
      return p((n) => n.getBlockProperties(e));
    },
    insertBlock(t, e, n) {
      const i = E(t), s = Q(e), r = Tt(n);
      return p((o) => o.insertBlock(i, s, r));
    },
    updateBlock(t, e, n = {}) {
      const i = E(t), s = Q(e), r = w(n);
      (!r || typeof r != "object" || Array.isArray(r)) && l("Invalid_request");
      for (const a of Object.keys(r))
        a === "schema" && l("Unsupported"), a !== "properties" && l("Invalid_request");
      const o = "properties" in r ? r.properties : {};
      (!o || typeof o != "object" || Array.isArray(o)) && l("Invalid_request"), Object.keys(o).length > 32 && l("Resource_limit");
      for (const [a, u] of Object.entries(o))
        St(a), u !== null && !["string", "number", "boolean"].includes(typeof u) && l("Unsupported");
      return p(
        (a) => a.updateBlock(
          i,
          s,
          o
        )
      );
    },
    upsertBlockProperty(t, e, n, i) {
      const s = E(t), r = St(e), o = w(n);
      return o === null && l("Invalid_request"), typeof o != "string" && typeof o != "number" && typeof o != "boolean" && l("Unsupported"), Ve(i, ["reset", "entityId"], !0), p((a) => a.upsertBlockProperty(s, r, o));
    },
    removeBlockProperty(t, e) {
      const n = E(t), i = St(e);
      return p((s) => s.removeBlockProperty(n, i));
    },
    getPageLinkedReferences(t) {
      const e = E(t);
      return p((n) => n.getPageLinkedReferences(e));
    }
  }),
  DB: F({
    q: ue,
    datascriptQuery: ue
  }),
  state: nn,
  ui: v,
  useSettingsSchema(t) {
    if (!nt) return Promise.reject(new H("Unsupported"));
    (!Array.isArray(t) || t.length > 64) && l("Invalid_request");
    const e = t.map((n) => {
      const i = w(n);
      return (!i || typeof i != "object" || Array.isArray(i) || typeof i.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(i.key) || !["boolean", "number", "string", "enum"].includes(String(i.type))) && l("Invalid_request"), i.type === "enum" && !Array.isArray(i.choices) && l("Invalid_request"), i;
    });
    return p((n) => n.useSettingsSchema(e));
  },
  Settings: F({
    async all() {
      const t = await p((e) => e.getSettings());
      return (!t || typeof t != "object" || Array.isArray(t)) && l("Invalid_request"), t;
    },
    async get(t) {
      const e = await p((i) => i.getSettings());
      (!e || typeof e != "object" || Array.isArray(e)) && l("Invalid_request");
      const n = e;
      return Object.prototype.hasOwnProperty.call(n, t) ? n[t] : null;
    },
    set(t, e) {
      (typeof t != "string" || !/^[a-zA-Z0-9_.-]+$/.test(t)) && l("Invalid_request");
      const n = w(e);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && l("Unsupported"), p((i) => i.updateSetting(t, n));
    }
  }),
  UI: F({
    registerPanel(t) {
      if (!nt) return Promise.reject(new H("Unsupported"));
      const e = w(t);
      (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).length !== 2 || typeof e.key != "string" || typeof e.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e.key) || !e.title.length) && l("Invalid_request"), (z(e.key) > 64 || z(e.title) > 128) && l("Resource_limit");
      const n = { key: e.key, title: e.title };
      return p((i) => i.registerSurface(n));
    },
    async setTree(t, e) {
      const n = sn(t), i = /* @__PURE__ */ new Map(), s = await at(e, 0, [n], i);
      await p((r) => r.setUiTree(n, s)), Wt(i);
    },
    async panel(t, e) {
      return ye("panel", t, e);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(t, e) {
      return ye("popup", t, e);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(t, e) {
      (typeof t != "string" || typeof e != "boolean") && l("Invalid_request"), await p((n) => n.setSurfaceVisible(t, e));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(t) {
      return It("key", t);
    }
  }),
  App: F({
    navigate(t) {
      return p((e) => e.navigate(de(t)));
    },
    openInSidebar(t) {
      return p((e) => e.openInSidebar(de(t)));
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(t, e) {
      return fe("toolbar", t, e);
    },
    registerShortcut(t, e) {
      return fe("shortcut", t, e);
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
      const t = w(await p((e) => e.getHostInfo()));
      return (!t || typeof t != "object" || Array.isArray(t)) && l("Invalid_request"), t;
    }
  }),
  Commands: F({
    registerEditorCommand(t, e) {
      if (!nt) return Promise.reject(new H("Unsupported"));
      typeof e != "function" && l("Invalid_request");
      const n = w(t);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((s) => {
        const r = s.codePointAt(0);
        return r < 32 || r >= 127 && r <= 159;
      })) && l("Invalid_request"), (z(n.key) > 64 || z(n.label) > 128) && l("Resource_limit");
      const i = { key: n.key, label: n.label };
      return p(
        (s) => s.registerEditorCommand(
          i,
          (r) => pt(r, async () => {
            const o = await e();
            return w(o), o;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: k });
Object.defineProperty(globalThis, "console", {
  value: F({
    log: (...t) => ot("info", t),
    info: (...t) => ot("info", t),
    warn: (...t) => ot("warn", t),
    error: (...t) => ot("error", t),
    debug: (...t) => ot("debug", t)
  })
});
async function pt(t, e) {
  _t && l("Invalid_request"), _t = t;
  try {
    const n = await e();
    for (; it.size; ) await Promise.all([...it]);
    return n;
  } finally {
    try {
      for (; At.length; ) {
        const n = At.shift();
        await p((i) => i.log(n.level, n.text));
      }
      Dt = 0;
    } finally {
      _t = null;
    }
  }
}
async function si(t) {
  if (nt && l("Invalid_request"), Ut) return [];
  nt = !0;
  try {
    return await pt(t, async () => {
      Et = Ke(await p((n) => n.getPluginInfo())), Ut = !0;
      const e = [];
      for (const n of Xt.splice(0))
        e.push(
          Promise.resolve().then(() => {
            const i = n.callback?.(Et);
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
    for (const n of Xt.splice(0))
      n.reject(e);
    throw e;
  } finally {
    nt = !1;
  }
}
function rn(t) {
  var e = 0, n = t.children, i = n && n.length;
  if (!i) e = 1;
  else for (; --i >= 0; ) e += n[i].value;
  t.value = e;
}
function on() {
  return this.eachAfter(rn);
}
function an(t) {
  var e = this, n, i = [e], s, r, o;
  do
    for (n = i.reverse(), i = []; e = n.pop(); )
      if (t(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
        i.push(s[r]);
  while (i.length);
  return this;
}
function ln(t) {
  for (var e = this, n = [e], i, s; e = n.pop(); )
    if (t(e), i = e.children, i) for (s = i.length - 1; s >= 0; --s)
      n.push(i[s]);
  return this;
}
function cn(t) {
  for (var e = this, n = [e], i = [], s, r, o; e = n.pop(); )
    if (i.push(e), s = e.children, s) for (r = 0, o = s.length; r < o; ++r)
      n.push(s[r]);
  for (; e = i.pop(); )
    t(e);
  return this;
}
function un(t) {
  return this.eachAfter(function(e) {
    for (var n = +t(e.data) || 0, i = e.children, s = i && i.length; --s >= 0; ) n += i[s].value;
    e.value = n;
  });
}
function hn(t) {
  return this.eachBefore(function(e) {
    e.children && e.children.sort(t);
  });
}
function fn(t) {
  for (var e = this, n = dn(e, t), i = [e]; e !== n; )
    e = e.parent, i.push(e);
  for (var s = i.length; t !== n; )
    i.splice(s, 0, t), t = t.parent;
  return i;
}
function dn(t, e) {
  if (t === e) return t;
  var n = t.ancestors(), i = e.ancestors(), s = null;
  for (t = n.pop(), e = i.pop(); t === e; )
    s = t, t = n.pop(), e = i.pop();
  return s;
}
function _n() {
  for (var t = this, e = [t]; t = t.parent; )
    e.push(t);
  return e;
}
function pn() {
  var t = [];
  return this.each(function(e) {
    t.push(e);
  }), t;
}
function yn() {
  var t = [];
  return this.eachBefore(function(e) {
    e.children || t.push(e);
  }), t;
}
function gn() {
  var t = this, e = [];
  return t.each(function(n) {
    n !== t && e.push({ source: n.parent, target: n });
  }), e;
}
function Kt(t, e) {
  var n = new Pt(t), i = +t.value && (n.value = t.value), s, r = [n], o, a, u, d;
  for (e == null && (e = bn); s = r.pop(); )
    if (i && (s.value = +s.data.value), (a = e(s.data)) && (d = a.length))
      for (s.children = new Array(d), u = d - 1; u >= 0; --u)
        r.push(o = s.children[u] = new Pt(a[u])), o.parent = s, o.depth = s.depth + 1;
  return n.eachBefore(vn);
}
function mn() {
  return Kt(this).eachBefore(xn);
}
function bn(t) {
  return t.children;
}
function xn(t) {
  t.data = t.data.data;
}
function vn(t) {
  var e = 0;
  do
    t.height = e;
  while ((t = t.parent) && t.height < ++e);
}
function Pt(t) {
  this.data = t, this.depth = this.height = 0, this.parent = null;
}
Pt.prototype = Kt.prototype = {
  constructor: Pt,
  count: on,
  each: an,
  eachAfter: cn,
  eachBefore: ln,
  sum: un,
  sort: hn,
  path: fn,
  ancestors: _n,
  descendants: pn,
  leaves: yn,
  links: gn,
  copy: mn
};
const kn = "2.1.2", wn = {
  version: kn
}, { version: In } = wn, Sn = Object.freeze({
  children: (t) => t.children,
  nodeSize: (t) => t.data.size,
  spacing: 0
});
function Ae(t) {
  const e = Object.assign({}, Sn, t);
  function n(a) {
    const u = e[a];
    return typeof u == "function" ? u : () => u;
  }
  function i(a) {
    const u = o(r(), a, (d) => d.children);
    return u.update(), u.data;
  }
  function s() {
    const a = n("nodeSize"), u = n("spacing");
    return class Ee extends Kt.prototype.constructor {
      constructor(h) {
        super(h);
      }
      copy() {
        const h = o(this.constructor, this, (m) => m.children);
        return h.each((m) => m.data = m.data.data), h;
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
          (h, m) => Ee.maxExtents(h, m.extents),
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
      static maxExtents(h, m) {
        return {
          top: Math.min(h.top, m.top),
          bottom: Math.max(h.bottom, m.bottom),
          left: Math.min(h.left, m.left),
          right: Math.max(h.right, m.right)
        };
      }
    };
  }
  function r() {
    const a = s(), u = n("nodeSize"), d = n("spacing");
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
        return d(this.data, h.data);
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
        return Pe(this), $e(this), this;
      }
    };
  }
  function o(a, u, d) {
    const h = (m, b) => {
      const I = new a(m);
      Object.assign(I, {
        parent: b,
        depth: b === null ? 0 : b.depth + 1,
        height: 0,
        length: 1
      });
      const C = d(m) || [];
      return I.children = C.length === 0 ? null : C.map((A) => h(A, I)), I.children && Object.assign(I, I.children.reduce(
        (A, R) => ({
          height: Math.max(A.height, R.height + 1),
          length: A.length + R.length
        }),
        I
      )), I;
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
      const d = typeof u > "u" ? e.children : u;
      return o(s(), a, d);
    },
    dump(a) {
      const u = n("nodeSize"), d = (h) => (m) => {
        const b = h + "  ", I = h + "    ", { x: C, y: A } = m, R = u(m), j = m.children || [], W = j.length === 0 ? " " : `,${b}children: [${I}${j.map(d(I)).join(I)}${b}],${h}`;
        return `{ size: [${R.join(", ")}],${b}x: ${C}, y: ${A}${W}},`;
      };
      return d(`
`)(a);
    }
  }), i;
}
Ae.version = In;
const Pe = (t, e = 0) => (t.y = e, (t.children || []).reduce((n, i) => {
  const [s, r] = n;
  Pe(i, t.y + t.ySize);
  const o = (s === 0 ? i.lExt : i.rExt).bottom;
  s !== 0 && An(t, s, r);
  const a = On(o, s, r);
  return [s + 1, a];
}, [0, null]), En(t), Nn(t), t), $e = (t, e, n) => {
  typeof e > "u" && (e = -t.relX - t.prelim, n = 0);
  const i = e + t.relX;
  return t.relX = i + t.prelim - n, t.prelim = 0, t.x = n + t.relX, (t.children || []).forEach((s) => $e(s, i, t.x)), t;
}, En = (t) => {
  (t.children || []).reduce((e, n) => {
    const [i, s] = e, r = i + n.shift, o = s + r + n.change;
    return n.relX += o, [r, o];
  }, [0, 0]);
}, An = (t, e, n) => {
  const i = t.children[e - 1], s = t.children[e];
  let r = i, o = i.relX, a = s, u = s.relX, d = !0;
  for (; r && a; ) {
    r.bottom > n.lowY && (n = n.next);
    const h = o + r.prelim - (u + a.prelim) + r.xSize / 2 + a.xSize / 2 + r.spacing(a);
    (h > 0 || h < 0 && d) && (u += h, Pn(s, h), $n(t, e, n.index, h)), d = !1;
    const m = r.bottom, b = a.bottom;
    m <= b && (r = Cn(r), r && (o += r.relX)), m >= b && (a = qn(a), a && (u += a.relX));
  }
  !r && a ? Mn(t, e, a, u) : r && !a && jn(t, e, r, o);
}, Pn = (t, e) => {
  t.relX += e, t.lExtRelX += e, t.rExtRelX += e;
}, $n = (t, e, n, i) => {
  const s = t.children[e], r = e - n;
  if (r > 1) {
    const o = i / r;
    t.children[n + 1].shift += o, s.shift -= o, s.change -= i - o;
  }
}, qn = (t) => t.hasChildren ? t.firstChild : t.lThr, Cn = (t) => t.hasChildren ? t.lastChild : t.rThr, Mn = (t, e, n, i) => {
  const s = t.firstChild, r = s.lExt, o = t.children[e];
  r.lThr = n;
  const a = i - n.relX - s.lExtRelX;
  r.relX += a, r.prelim -= a, s.lExt = o.lExt, s.lExtRelX = o.lExtRelX;
}, jn = (t, e, n, i) => {
  const s = t.children[e], r = s.rExt, o = t.children[e - 1];
  r.rThr = n;
  const a = i - n.relX - s.rExtRelX;
  r.relX += a, r.prelim -= a, s.rExt = o.rExt, s.rExtRelX = o.rExtRelX;
}, Nn = (t) => {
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
}, On = (t, e, n) => {
  for (; n !== null && t >= n.lowY; )
    n = n.next;
  return {
    lowY: t,
    index: e,
    next: n
  };
}, ft = Math.PI, Gt = 2 * ft, et = 1e-6, Tn = Gt - et;
function qe(t) {
  this._ += t[0];
  for (let e = 1, n = t.length; e < n; ++e)
    this._ += arguments[e] + t[e];
}
function Bn(t) {
  let e = Math.floor(t);
  if (!(e >= 0)) throw new Error(`invalid digits: ${t}`);
  if (e > 15) return qe;
  const n = 10 ** e;
  return function(i) {
    this._ += i[0];
    for (let s = 1, r = i.length; s < r; ++s)
      this._ += Math.round(arguments[s] * n) / n + i[s];
  };
}
function Ce(t, e, n, i) {
  return t === n && e === i;
}
function zn(t) {
  const e = Math.floor(t);
  if (!(e <= 15)) return Ce;
  const n = 10 ** e, i = function(s) {
    return Math.round(s * n);
  };
  return function(s, r, o, a) {
    return i(s) === i(o) && i(r) === i(a);
  };
}
class Rn {
  constructor(e) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = e == null ? qe : Bn(e), this._equal = e == null ? Ce : zn(e);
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
    let o = this._x1, a = this._y1, u = i - e, d = s - n, h = o - e, m = a - n, b = h * h + m * m;
    if (this._x1 === null)
      this._append`M${this._x1 = e},${this._y1 = n}`;
    else if (b > et) if (!(Math.abs(m * u - d * h) > et) || !r)
      this._append`L${this._x1 = e},${this._y1 = n}`;
    else {
      let I = i - o, C = s - a, A = u * u + d * d, R = I * I + C * C, j = Math.sqrt(A), W = Math.sqrt(b), yt = r * Math.tan((ft - Math.acos((A + b - R) / (2 * j * W))) / 2), J = yt / W, lt = yt / j;
      Math.abs(J - 1) > et && this._append`L${e + J * h},${n + J * m}`, this._append`A${r},${r},0,0,${+(m * I > h * C)},${this._x1 = e + lt * u},${this._y1 = n + lt * d}`;
    }
  }
  arc(e, n, i, s, r, o) {
    if (e = +e, n = +n, i = +i, o = !!o, i < 0) throw new Error(`negative radius: ${i}`);
    let a = i * Math.cos(s), u = i * Math.sin(s), d = e + a, h = n + u, m = 1 ^ o, b = o ? s - r : r - s;
    if (this._x1 === null ? this._append`M${d},${h}` : (Math.abs(this._x1 - d) > et || Math.abs(this._y1 - h) > et) && this._append`L${d},${h}`, !!i) {
      if (b < 0 && (b = b % Gt + Gt), b > Tn)
        this._append`A${i},${i},0,1,${m},${e - a},${n - u}A${i},${i},0,1,${m},${this._x1 = d},${this._y1 = h}`;
      else if (b > et) {
        const I = e + i * Math.cos(r), C = n + i * Math.sin(r);
        if (b >= ft && this._equal(d, h, I, C)) {
          b /= 2;
          let A = s + b;
          this._append`A${i},${i},0,${+(b >= ft)},${m},${e + i * Math.cos(A)},${n + i * Math.sin(A)}`;
        }
        this._append`A${i},${i},0,${+(b >= ft)},${m},${this._x1 = I},${this._y1 = C}`;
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
function ge(t) {
  return function() {
    return t;
  };
}
const me = 1e-12;
function Un(t) {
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
  }, () => new Rn(e);
}
var Xn = Array.prototype.slice;
function Dn(t) {
  return t[0];
}
function Ln(t) {
  return t[1];
}
class Gn {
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
function Fn(t) {
  return new Gn(t, !0);
}
function Hn(t) {
  return t.source;
}
function Yn(t) {
  return t.target;
}
function Wn(t) {
  let e = Hn, n = Yn, i = Dn, s = Ln, r = null, o = null, a = Un(u);
  function u() {
    let d;
    const h = Xn.call(arguments), m = e.apply(this, h), b = n.apply(this, h);
    if (r == null && (o = t(d = a())), o.lineStart(), h[0] = m, o.point(+i.apply(this, h), +s.apply(this, h)), h[0] = b, o.point(+i.apply(this, h), +s.apply(this, h)), o.lineEnd(), d) return o = null, d + "" || null;
  }
  return u.source = function(d) {
    return arguments.length ? (e = d, u) : e;
  }, u.target = function(d) {
    return arguments.length ? (n = d, u) : n;
  }, u.x = function(d) {
    return arguments.length ? (i = typeof d == "function" ? d : ge(+d), u) : i;
  }, u.y = function(d) {
    return arguments.length ? (s = typeof d == "function" ? d : ge(+d), u) : s;
  }, u.context = function(d) {
    return arguments.length ? (d == null ? r = o = null : o = t(r = d), u) : r;
  }, u;
}
function Vn() {
  return Wn(Fn);
}
function $t() {
}
function be(t, e, n) {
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
        be(this, this._x1, this._y1);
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
        be(this, t, e);
        break;
    }
    this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e;
  }
};
function Me(t, e) {
  this._basis = new Zt(t), this._beta = e;
}
Me.prototype = {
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
    return e === 1 ? new Zt(i) : new Me(i, e);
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
        qt(this, t, e);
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
  if (t._l01_a > me) {
    var a = 2 * t._l01_2a + 3 * t._l01_a * t._l12_a + t._l12_2a, u = 3 * t._l01_a * (t._l01_a + t._l12_a);
    i = (i * a - t._x0 * t._l12_2a + t._x2 * t._l01_2a) / u, s = (s * a - t._y0 * t._l12_2a + t._y2 * t._l01_2a) / u;
  }
  if (t._l23_a > me) {
    var d = 2 * t._l23_2a + 3 * t._l23_a * t._l12_a + t._l12_2a, h = 3 * t._l23_a * (t._l23_a + t._l12_a);
    r = (r * d + t._x1 * t._l23_2a - e * t._l12_2a) / h, o = (o * d + t._y1 * t._l23_2a - n * t._l12_2a) / h;
  }
  t._context.bezierCurveTo(i, s, r, o, t._x2, t._y2);
}
function je(t, e) {
  this._context = t, this._alpha = e;
}
je.prototype = {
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
    return e ? new je(i, e) : new Qt(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Ne(t, e) {
  this._context = t, this._alpha = e;
}
Ne.prototype = {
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
        ee(this, t, e);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = t, this._y0 = this._y1, this._y1 = this._y2, this._y2 = e;
  }
};
(function t(e) {
  function n(i) {
    return e ? new Ne(i, e) : new Jt(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function Oe(t, e) {
  this._context = t, this._alpha = e;
}
Oe.prototype = {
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
    return e ? new Oe(i, e) : new te(i, 0);
  }
  return n.alpha = function(i) {
    return t(+i);
  }, n;
})(0.5);
function xe(t) {
  return t < 0 ? -1 : 1;
}
function ve(t, e, n) {
  var i = t._x1 - t._x0, s = e - t._x1, r = (t._y1 - t._y0) / (i || s < 0 && -0), o = (n - t._y1) / (s || i < 0 && -0), a = (r * s + o * i) / (i + s);
  return (xe(r) + xe(o)) * Math.min(Math.abs(r), Math.abs(o), 0.5 * Math.abs(a)) || 0;
}
function ke(t, e) {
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
        zt(this, this._t0, ke(this, this._t0));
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
          this._point = 3, zt(this, ke(this, n = ve(this, t, e)), n);
          break;
        default:
          zt(this, this._t0, n = ve(this, t, e));
          break;
      }
      this._x0 = this._x1, this._x1 = t, this._y0 = this._y1, this._y1 = e, this._t0 = n;
    }
  }
};
Object.create(Ft.prototype).point = function(t, e) {
  Ft.prototype.point.call(this, e, t);
};
const we = [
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
], Kn = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g;
async function Zn(t) {
  const e = [...t.matchAll(Kn)];
  if (e.length === 0) return t;
  let n = t;
  for (const i of e)
    try {
      const s = await k.Editor.getBlock(i[1]), r = s?.content ? ne(s.content) : "[MISSING BLOCK]";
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
function Qn(t) {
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
  if (!Qn(t)) return null;
  const n = await Zn(t.content ?? ""), i = ne(n).replace(/^[#\s]+/, "").trim(), s = t.collapsed === !0, r = [];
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
function Jn(t) {
  return { width: Math.min(320, Math.max(40, t.length * 7.5 + 16)), height: 28 };
}
function ti(t, e, n) {
  const i = n[t];
  return i ? { width: i.width, height: i.height } : Jn(e);
}
function Te(t, e, n, i) {
  const { width: s, height: r } = ti(t.key, t.title, i);
  return {
    title: t.title,
    uuid: t.uuid,
    key: t.key,
    width: s,
    height: r,
    depth: e,
    branch: n,
    children: t.children.map(
      (o, a) => Te(o, e + 1, e === 0 ? a : n, i)
    )
  };
}
const Rt = 12, Ie = 60;
function ei(t) {
  const e = Ae({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (a) => [a.data.height + Rt, a.data.width + Ie],
    spacing: (a, u) => a.parent === u.parent ? 0 : Ie / 2
  }), n = e.hierarchy(t);
  e(n);
  const i = [];
  let s = 1 / 0, r = -1 / 0, o = -1 / 0;
  return n.each((a) => {
    const u = a.y, d = a.x;
    i.push({ node: a.data, cx: u, cy: d }), s = Math.min(s, d - (a.data.height + Rt) / 2), r = Math.max(r, d + (a.data.height + Rt) / 2), o = Math.max(o, u + a.data.width);
  }), { nodes: i, width: o, height: r - s };
}
const ni = Vn().x((t) => t[0]).y((t) => t[1]);
function ii(t, e, n, i) {
  const s = String(ni({ source: [t, e], target: [n, i] })), r = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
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
  const t = k.state(null), e = k.state(!1), n = k.state({});
  await k.useSettingsSchema([
    {
      key: "markmapTheme",
      type: "string",
      default: "light-gray",
      title: "Mindmap background theme",
      description: "One of the 16 markmap background themes"
    }
  ]);
  const i = k.state("light-gray");
  k.Settings.get("markmapTheme").then((_) => {
    typeof _ == "string" && rt.some((c) => c.key === _) && (i.value = _);
  });
  const s = {}, r = k.state(0), o = { offsetX: 0, offsetY: 0, scale: 1 }, a = k.state(0), u = k.state(null), d = ["#000000", "#ff0000", "#ff8c00", "#ffd700", "#00a000", "#0000cd", "#8b00ff", "#8b4513"], h = k.state(!1);
  let m = !0;
  try {
    v.canvas({ panEnabled: !0, children: [] });
  } catch {
    m = !1;
  }
  const b = k.state("draw"), I = k.state(0), C = k.state(2), A = k.state([]), R = [];
  let j = null, W = 0;
  const yt = (_) => {
    j && (W += 1, !(W < 6) && (W = 0, A.value = [...A.value]));
  };
  async function J() {
    e.value = !0;
    try {
      const _ = await k.Editor.getCurrentBlock();
      if (_?.uuid) {
        const g = await k.Editor.getBlockTree(_.uuid), S = g ? await Ht(g) : null;
        t.value = S, e.value = !1;
        return;
      }
      const c = await k.Editor.getCurrentPageBlocksTree(), y = [];
      for (const g of c ?? []) {
        const S = await Ht(g);
        S && y.push(S);
      }
      if (y.length === 0)
        t.value = null;
      else if (y.length === 1)
        t.value = y[0];
      else {
        const g = await k.Editor.getCurrentPage();
        t.value = {
          title: g?.name ?? "page",
          uuid: null,
          key: "virtual-root",
          children: y
        };
      }
    } catch {
      t.value = null;
    }
    e.value = !1;
  }
  const lt = async () => {
    await J(), Mt();
  };
  await k.App.registerToolbarItem(
    { key: "mark-map", label: "Open mindmap mode", icon: "tournament" },
    lt
  ), await k.App.registerShortcut(
    { key: "mark-map-open", label: "Open Markmap", binding: "ctrl+alt+m" },
    lt
  ), k.App.onGraphChanged(() => J());
  let gt = /* @__PURE__ */ new Map();
  const Be = (_) => {
    gt = /* @__PURE__ */ new Map();
    const c = (y, g) => {
      y.uuid && gt.set(y.uuid, { node: y, parent: g });
      for (const S of y.children) c(S, y);
    };
    c(_, null);
  }, mt = (_) => {
    o.scale = Math.min(4, Math.max(0.2, o.scale * _)), a.value += 1;
  }, ze = 720, Re = 480;
  let Ct = { width: 400, height: 200 };
  const Mt = () => {
    const _ = Math.min(
      2,
      Math.max(0.2, Math.min(ze / Ct.width, Re / Ct.height))
    );
    o.scale = _, o.offsetX = 8, o.offsetY = 8, a.value += 1;
  }, ie = (_) => {
    const c = t.value;
    if (!c) return;
    const y = {}, g = (S, D) => {
      D >= _ && S.uuid && S.children.length > 0 && (y[S.uuid] = !0);
      for (const V of S.children) g(V, D + 1);
    };
    g(c, 0), n.value = y;
  }, se = (_, c) => {
    if (_.uuid && n.value[_.uuid] === !0) return c;
    let y = c;
    for (const g of _.children)
      y = Math.max(y, se(g, c + 1));
    return y;
  }, re = (_) => {
    const c = t.value;
    if (!c) return;
    const y = se(c, 0);
    ie(Math.max(0, y + _));
  }, Ue = () => {
    const _ = t.value;
    if (!_) return;
    const c = { ...n.value }, y = (g) => {
      if (g.uuid && c[g.uuid] === !0)
        return delete c[g.uuid], !0;
      for (const S of g.children)
        if (y(S)) return !0;
      return !1;
    };
    y(_) && (n.value = c);
  }, Xe = () => {
    const _ = t.value;
    if (!_) return;
    const c = { ...n.value }, y = (g) => {
      for (let S = g.children.length - 1; S >= 0; S--)
        if (y(g.children[S])) return !0;
      return g.uuid && g.children.length > 0 && c[g.uuid] !== !0 ? (c[g.uuid] = !0, !0) : !1;
    };
    y(_) && (n.value = c);
  }, bt = (_) => {
    const c = t.value;
    if (!c) return;
    const y = u.value;
    if (!y) {
      c.uuid ? u.value = c.uuid : c.children[0]?.uuid && (u.value = c.children[0].uuid ?? null);
      return;
    }
    const g = gt.get(y);
    if (g) {
      if (_ === "parent" && g.parent?.uuid)
        u.value = g.parent.uuid;
      else if (_ === "child" && g.node.children[0]?.uuid)
        u.value = g.node.children[0].uuid ?? null;
      else if ((_ === "next" || _ === "prev") && g.parent) {
        const S = g.parent.children, D = S.findIndex((K) => K.uuid === y), O = S[D + (_ === "next" ? 1 : -1)];
        O?.uuid && (u.value = O.uuid);
      }
    }
  }, De = (_) => {
    const c = _.points;
    if (c.length < 2) return [];
    const [y, g] = c[0], [S, D] = c[c.length - 1], V = (P, $) => [P - y, $ - g];
    if (_.mode === "draw") {
      const P = [{ type: "move", x: 0, y: 0 }];
      for (let $ = 1; $ < c.length; $++) {
        const [L, N] = V(c[$][0], c[$][1]);
        P.push({ type: "line", x: L, y: N });
      }
      return P;
    }
    if (_.mode === "line" || _.mode === "arrow") {
      const [P, $] = V(S, D), L = [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: P, y: $ }
      ];
      if (_.mode === "arrow") {
        const N = Math.hypot(P, $) || 1, ut = P / N, ht = $ / N, kt = Math.min(14, N / 2) + _.width;
        for (const Nt of [1, -1]) {
          const st = 30 * Math.PI / 180 * Nt, wt = ut * Math.cos(st) - ht * Math.sin(st), f = ut * Math.sin(st) + ht * Math.cos(st);
          L.push({ type: "move", x: P, y: $ }), L.push({ type: "line", x: P - wt * kt, y: $ - f * kt });
        }
      }
      return L;
    }
    const [O, K] = V(S, D);
    if (_.mode === "rectangle")
      return [
        { type: "move", x: 0, y: 0 },
        { type: "line", x: O, y: 0 },
        { type: "line", x: O, y: K },
        { type: "line", x: 0, y: K },
        { type: "line", x: 0, y: 0 }
      ];
    const xt = [], jt = O / 2, vt = K / 2, ct = Math.abs(O) / 2, tt = Math.abs(K) / 2, Z = 32;
    for (let P = 0; P <= Z; P++) {
      const $ = P / Z * Math.PI * 2, L = jt + ct * Math.cos($), N = vt + tt * Math.sin($);
      xt.push({ type: P === 0 ? "move" : "line", x: L, y: N });
    }
    return xt;
  }, Le = (_) => {
    if (!h.value) return;
    const c = _;
    !c || typeof c.x != "number" || typeof c.y != "number" || (c.type === "down" ? (j = {
      mode: b.value,
      color: d[I.value % d.length],
      width: C.value,
      points: [[c.x, c.y]]
    }, R.length = 0) : c.type === "move" && j ? (j.points.push([c.x, c.y]), yt()) : (c.type === "up" || c.type === "cancel") && j && (j.points.push([c.x, c.y]), A.value = [...A.value, j], j = null));
  };
  k.UI.onKey((_) => {
    const c = _.key;
    if ((_.ctrl || _.meta) && c === "p") {
      h.value = !h.value;
      return;
    }
    if (h.value && (_.ctrl || _.meta) && c === "z") {
      if (_.shift) {
        const y = R.pop();
        y && (A.value = [...A.value, y]);
      } else {
        const y = [...A.value], g = y.pop();
        g && (R.push(g), A.value = y);
      }
      return;
    }
    if (h.value && !_.ctrl && !_.meta) {
      if (c >= "1" && c <= "8" && c.length === 1) {
        I.value = Number(c) - 1;
        return;
      }
      const y = {
        d: "draw",
        l: "line",
        t: "rectangle",
        r: "ellipse",
        a: "arrow"
      };
      if (c === "c") {
        A.value = [], R.length = 0;
        return;
      }
      if (y[c]) {
        b.value = y[c];
        return;
      }
    }
    if (!(_.ctrl || _.meta || _.alt))
      if (c === "q")
        k.UI.setPopupVisible("main", !1);
      else {
        if (c === "r" || c === "`")
          return J();
        c === "-" ? mt(1 / 1.25) : c === "=" ? mt(1.25) : c === " " || c === "0" ? Mt() : c >= "1" && c <= "5" && c.length === 1 ? ie(Number(c)) : c === "9" ? n.value = {} : c === "h" ? re(-1) : c === "l" ? re(1) : c === "j" ? Ue() : c === "k" ? Xe() : c === "p" ? bt("prev") : c === "n" ? bt("next") : c === "b" ? bt("parent") : c === "," ? bt("child") : c === "." ? u.value = null : c === "ArrowLeft" || c === "H" && _.shift ? (o.offsetX += 80, a.value += 1) : c === "ArrowRight" || c === "L" && _.shift ? (o.offsetX -= 80, a.value += 1) : c === "ArrowUp" || c === "K" && _.shift ? (o.offsetY += 80, a.value += 1) : (c === "ArrowDown" || c === "J" && _.shift) && (o.offsetY -= 80, a.value += 1);
      }
  }), await k.UI.popup({ key: "main", title: "Markmap", width: 0.92, height: 0.9 }, () => {
    const _ = t.value;
    if (!_)
      return v.column({ gap: 8, padding: 12 }, [
        v.text({ content: e.value ? "Loading…" : "No blocks on this page yet.", size: 13 })
      ]);
    Be(_), a.value;
    const c = rt.find((f) => f.key === i.value) ?? rt[0], y = n.value, g = /* @__PURE__ */ new Map(), S = (f) => {
      f.uuid && g.set(f.uuid, f.children.length);
      for (const x of f.children) S(x);
    };
    S(_);
    const D = (f) => ({
      ...f,
      children: f.uuid && y[f.uuid] ? [] : f.children.map(D)
    });
    r.value;
    const V = Te(D(_), 0, 0, s), { nodes: O, width: K, height: xt } = ei(V);
    Ct = { width: Math.max(80, K), height: Math.max(60, xt) };
    const jt = /* @__PURE__ */ new Map(), vt = /* @__PURE__ */ new Map();
    for (const f of O) {
      jt.set(f.node, f);
      for (const x of f.node.children)
        O.find((T) => T.node === x) && vt.set(x, f);
    }
    let ct = 1 / 0;
    for (const f of O) ct = Math.min(ct, f.cy - f.node.height / 2);
    const tt = -ct + 8, Z = 8, P = u.value, $ = /* @__PURE__ */ new Set();
    if (P) {
      const f = gt.get(P);
      if (f) {
        const x = (M) => {
          M.uuid && $.add(M.uuid);
          for (const T of M.children) x(T);
        };
        x(f.node);
      }
    }
    const L = (f) => P ? ((M, T, Y) => {
      const U = [1, 3, 5].map((G) => parseInt(M.slice(G, G + 2), 16)), X = [1, 3, 5].map((G) => parseInt(T.slice(G, G + 2), 16));
      return "#" + U.map((G, Ot) => Math.round(G + (X[Ot] - G) * Y).toString(16).padStart(2, "0")).join("");
    })(f, c.bg, 0.75) : f, N = [];
    for (const f of O) {
      const x = we[f.node.branch % we.length];
      f.cx + Z, f.cy + tt;
      const M = vt.get(f.node);
      if (M) {
        const U = M.cx + Z + M.node.width, X = M.cy + tt, G = f.cx + Z, Ot = f.cy + tt, oe = ii(U, X, G, Ot);
        if (oe.length > 0) {
          const Ge = !P || (f.node.uuid ? $.has(f.node.uuid) : !0);
          N.push(
            v.path({
              key: `edge-${f.cx}-${f.cy}`,
              x: U,
              y: X,
              commands: oe,
              stroke: Ge ? x : L(x),
              strokeWidth: 1.5
            })
          );
        }
      }
      const T = !P || (f.node.uuid ? $.has(f.node.uuid) : !0);
      if (N.push(
        v.positioned({
          key: `node-${f.node.key}`,
          x: f.cx + Z,
          y: f.cy + tt - f.node.height / 2,
          measure: !0,
          child: v.button({
            label: f.node.title,
            variant: "ghost",
            children: [v.text({
              content: f.node.title,
              color: T ? c.fg : L(c.fg),
              size: 13
            })],
            onPress: () => {
              f.node.uuid && k.App.navigate({ kind: "block", uuid: f.node.uuid });
            }
          })
        })
      ), (f.node.uuid && g.get(f.node.uuid) || 0) > 0 && f.node.uuid) {
        const U = f.node.uuid, X = y[U] === !0;
        N.push(
          v.positioned({
            key: `toggle-${U}`,
            x: f.cx + Z + f.node.width + 2,
            y: f.cy + tt - 9,
            child: v.button({
              label: X ? "●" : "○",
              variant: "ghost",
              onPress: () => {
                n.value = { ...n.value, [U]: !X };
              }
            })
          })
        );
      }
    }
    const ut = A.value, ht = j ? [...ut, j] : ut;
    for (let f = 0; f < ht.length; f++) {
      const x = ht[f], M = De(x);
      M.length === 0 || x.points.length === 0 || N.push(
        v.path({
          key: `pen-${f}-${x.points.length}`,
          x: x.points[0][0],
          y: x.points[0][1],
          commands: M,
          stroke: x.color,
          strokeWidth: x.width
        })
      );
    }
    const kt = rt.map(
      (f) => v.button({
        label: "",
        variant: "ghost",
        children: [v.text({ content: "●", color: f.bg, size: 14 })],
        onPress: () => {
          i.value = f.key, k.Settings.set("markmapTheme", f.key);
        }
      })
    ), Nt = v.column({ gap: 0, padding: 2, background: c.bg }, [
      ...kt,
      v.button({
        label: "",
        variant: "ghost",
        children: [v.text({ content: "🎲", color: c.fg, size: 12 })],
        onPress: () => {
          const f = rt[Math.floor(Math.random() * rt.length)];
          i.value = f.key, k.Settings.set("markmapTheme", f.key);
        }
      })
    ]), st = v.row({ gap: 2, padding: 4, background: c.bg }, [
      v.button({
        label: "",
        variant: "ghost",
        children: [v.text({ content: "−", color: c.fg, size: 14 })],
        onPress: () => mt(1 / 1.25)
      }),
      v.button({
        label: "",
        variant: "ghost",
        children: [v.text({ content: "+", color: c.fg, size: 14 })],
        onPress: () => mt(1.25)
      }),
      v.button({
        label: "",
        variant: "ghost",
        children: [v.text({ content: "⤢", color: c.fg, size: 14 })],
        onPress: () => Mt()
      }),
      v.button({
        label: "",
        variant: "ghost",
        children: [v.text({ content: "✏", color: h.value ? "#d62728" : c.fg, size: 14 })],
        onPress: () => {
          h.value = !h.value;
        }
      }),
      ...h.value ? d.map(
        (f, x) => v.button({
          label: "",
          variant: "ghost",
          children: [v.text({
            content: "●",
            color: f,
            size: x === I.value ? 16 : 11
          })],
          onPress: () => {
            I.value = x;
          }
        })
      ) : []
    ]), wt = {
      children: N,
      background: c.bg,
      offsetX: o.offsetX,
      offsetY: o.offsetY,
      scale: o.scale,
      onPointer: Le,
      onMeasure: (f) => {
        const x = f;
        if (!x || typeof x != "object" || !x.measurements) return;
        let M = !1;
        for (const T of Object.keys(x.measurements)) {
          const Y = x.measurements[T];
          if (!Y || typeof Y.width != "number") continue;
          const U = T.startsWith("node-") ? T.slice(5) : T, X = s[U];
          (!X || Math.abs(X.width - Y.width) > 0.5 || Math.abs(X.height - Y.height) > 0.5) && (s[U] = { width: Y.width, height: Y.height }, M = !0);
        }
        M && (r.value += 1);
      },
      onViewport: (f) => {
        const x = f;
        x && typeof x.offsetX == "number" && (o.offsetX = x.offsetX, o.offsetY = x.offsetY ?? o.offsetY, o.scale = x.scale ?? o.scale);
      }
    };
    return m && (wt.panEnabled = !h.value), v.row({ background: c.bg }, [
      Nt,
      v.column({ background: c.bg }, [
        st,
        v.scroll(v.canvas(wt))
      ])
    ]);
  });
});
export {
  si as run
};
