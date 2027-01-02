const mn = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "assets",
  "network",
  "local_services"
], vn = [
  "default",
  "primary",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "accent",
  "danger",
  "warning",
  "info",
  "success"
];
class ue extends Error {
  constructor(t, n) {
    super(n ? t + ": " + n : t), this.code = t, this.name = "PluginError";
  }
}
const gr = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new ue(e);
}
function ee(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && i("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function x(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function o(l) {
    const u = ee(l);
    return n += u, (u > 32768 || n > 65536) && i("Resource_limit"), l;
  }
  function s(l, u) {
    if ((++t > 4096 || u > 16 || (n += 16) > 65536) && i("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return o(l);
    if (typeof l == "number")
      return Number.isFinite(l) || i("Invalid_request"), l;
    (typeof l != "object" || r.has(l)) && i("Invalid_request");
    const p = Array.isArray(l), w = Object.getPrototypeOf(l);
    (p ? w !== Array.prototype : w !== Object.prototype && w !== null) && i("Invalid_request"), r.add(l);
    try {
      const v = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(v).some((B) => typeof B != "string") && i("Invalid_request"), p)
        return l.length > 4096 && i("Resource_limit"), Object.keys(v).length !== l.length + 1 && i("Invalid_request"), Array.from({ length: l.length }, (B, N) => {
          const K = v[String(N)];
          return (!K || !("value" in K)) && i("Invalid_request"), s(K.value, u + 1);
        });
      const C = /* @__PURE__ */ Object.create(null);
      for (const B of Object.keys(v)) {
        const N = v[B];
        "value" in N || i("Invalid_request"), N.value !== void 0 && (C[o(B)] = s(N.value, u + 1));
      }
      return C;
    } finally {
      r.delete(l);
    }
  }
  return s(e, 0);
}
function S(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return x(e), e.length || i("Invalid_request"), e;
  const t = x(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function kn(e) {
  if (e === void 0) return !1;
  const t = x(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function jn(e) {
  typeof e != "string" && i("Invalid_request"), x(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function te(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && i("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Rn(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Nt(e) {
  const t = x(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && i("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function nt(e, t = !1) {
  const n = x(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && i("Resource_limit");
  for (const [o, s] of r)
    wt(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(r);
}
function hr(e) {
  const t = x(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && i("Invalid_request"), n === "keepUUID" && r && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function yr(e) {
  const t = x(e);
  let n = 0, r = 0;
  const o = (s) => {
    ++n > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(u) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const l = nt(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(l).length, r > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: Ee(s.content),
      properties: l,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function _n(e) {
  const t = x(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && i("Invalid_request"), nt("properties" in t ? t.properties : {});
}
function Bn(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), ee(e) > 64 && i("Resource_limit"), e;
}
function wt(e) {
  return typeof e != "string" && i("Invalid_request"), e.includes("/") ? jn(e) : Bn(e);
}
function Ee(e) {
  return typeof e != "string" && i("Invalid_request"), x(e);
}
function pr(e, t, n = !1) {
  if (e === void 0) return;
  const r = x(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  for (const [o, s] of Object.entries(r))
    t.includes(o) || i("Invalid_request"), n && typeof s != "boolean" && i("Invalid_request"), (!n || s !== !1) && i("Unsupported");
}
function br(e) {
  const t = e.grantedCapabilities;
  Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > mn.length || t.some((r) => !mn.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request");
  const n = e.workspace;
  return n !== void 0 && (!Number.isSafeInteger(n?.version) || n.version < 1 || !Array.isArray(n.operations) || n.operations.some((r) => typeof r != "string") || n.granted !== t.includes("editor_command")) && i("Invalid_request"), te({
    workspace: n && Object.freeze({
      version: n.version,
      granted: n.granted,
      operations: Object.freeze([...n.operations])
    }),
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Fe = null, ke = null, kt = !1, Me = !1;
const Ve = /* @__PURE__ */ new Set(), Wt = [], rt = [];
let Ft = 0;
function xe(e) {
  return Ve.add(e), Promise.prototype.then.call(
    e,
    () => Ve.delete(e),
    () => Ve.delete(e)
  ), e;
}
class wr extends Promise {
  then(t, n) {
    return xe(super.then(t, n));
  }
}
function b(e) {
  if (!Fe) return Promise.reject(new ue("Invalid_request"));
  const t = e(Fe).catch((n) => {
    throw typeof n == "string" && gr.has(n) ? new ue(n) : n;
  });
  return xe(t);
}
const ot = /* @__PURE__ */ new Map();
function Nn() {
  return Se("external-model", ({ key: e, payload: t }) => {
    if (typeof e == "string" && (typeof t == "string" || t === null))
      return ot.get(e)?.(t);
  });
}
function zn(e) {
  const t = !ot.size;
  for (const [n, r] of Object.entries(e))
    typeof r == "function" && ot.set(n, r);
  return t && ot.size && kt && !Me && Nn(), O;
}
function mr(e, t) {
  if (typeof e == "function") t = e;
  else if (e && typeof e == "object")
    zn(e);
  else if (e !== void 0)
    return Promise.reject(new ue("Unsupported"));
  return t !== void 0 && typeof t != "function" ? Promise.reject(new ue("Unsupported")) : kt ? t === void 0 ? Promise.resolve() : Promise.reject(new ue("Unsupported")) : new wr(
    (n, r) => Wt.push({ callback: t, resolve: n, reject: r })
  );
}
const vr = 32, kr = 8192, _r = 2048;
let We = 0;
function Ir(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(x(e));
  } catch (t) {
    if (t instanceof ue) return `<${t.code}>`;
    throw t;
  }
}
function Ar(e, t) {
  let n = 0, r = "";
  for (const o of e) {
    const s = o.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const l = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + l > t) break;
    r += o, n += l;
  }
  return r;
}
function me(e, t) {
  if (rt.length >= vr) {
    We++;
    return;
  }
  const n = Ar(
    t.map(Ir).join(" "),
    _r
  ), r = ee(n);
  if (Ft + r > kr) {
    We++;
    return;
  }
  Ft += r, rt.push({ level: e, text: n });
}
function In(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const n = x({ query: e, inputs: t });
  return b(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function Pr(e) {
  const t = x(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && i("Unsupported");
  return b((n) => n.querySimple(t));
}
const Xt = /* @__PURE__ */ new Map(), _t = /* @__PURE__ */ new Map(), mt = /* @__PURE__ */ new Map();
function Dn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function Yt(e) {
  return b(
    (t) => t.allocateCallback(
      (n, r) => Ke(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function qr(e, t, n) {
  const r = Dn(e);
  n.set(r, t);
  let o = _t.get(r);
  return o || (o = Yt((s) => {
    const l = Xt.get(r);
    if (l) return l(s);
  }), _t.set(r, o)), o;
}
function Ln(e) {
  Xt.delete(e);
  const t = _t.get(e);
  return t ? (_t.delete(e), t) : null;
}
function At(e) {
  e.length !== 0 && Promise.all(e).then((t) => b((n) => n.releaseCallbacks(t))).catch(
    (t) => me("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function xr(e, t) {
  const n = mt.get(e), r = [];
  for (const o of t.keys())
    if (!n || !n.has(o)) {
      const s = Ln(o);
      s && r.push(s);
    }
  At(r);
}
function Un(e, t) {
  const n = [];
  for (const r of [...mt.get(e) ?? []])
    if (!t.has(r)) {
      const o = Ln(r);
      o && n.push(o);
    }
  for (const [r, o] of t) Xt.set(r, o);
  t.size === 0 ? mt.delete(e) : mt.set(e, new Set(t.keys())), At(n);
}
let An = 0;
async function vt(e, t, n, r, o) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && Oe.has(e))
    return o.add(e), vt(e.value, t, n, r, o);
  if (typeof e == "function") {
    if ("actions" in r) {
      if (r.actions.size >= 1024)
        throw new RangeError("A pane can have at most 1024 actions. Render fewer rows at once.");
      const s = Dn(n);
      if (r.fields.has(s)) throw new RangeError("Duplicate button actionKey in one surface.");
      const l = _e.get(n[0])?.pane?.fields.get(s) ?? ++An;
      return r.fields.set(s, l), r.actions.set(l, e), { slot: l };
    }
    return { slot: await qr(n, e, r) };
  }
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return ee(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let l = 0; l < e.length; l++)
      s.push(await vt(e[l], t + 1, [...n, String(l)], r, o));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const l = /* @__PURE__ */ Object.create(null);
    for (const u of Object.keys(e)) {
      ee(u) > 128 && i("Resource_limit");
      const p = e[u];
      if (p === void 0 || u === "actionKey" && e.type === "button") continue;
      let w = [...n, u];
      if (u === "onPress") {
        const v = e.actionKey;
        w = typeof v == "string" ? [n[0], "button", v] : [n[0], "press", String(++An)];
      }
      l[u] = await vt(p, t + 1, w, r, o);
    }
    return l;
  }
  i("Invalid_request");
}
const _e = /* @__PURE__ */ new Map(), Ne = /* @__PURE__ */ new Set();
let Vt, It = 0;
const Oe = /* @__PURE__ */ new WeakMap();
let Gt = !1;
function Zt() {
  !Fe || Gt || !Ne.size || (Gt = !0, xe(Promise.resolve().then(Sr)));
}
async function Pt(e, t, n = !1, r = !1) {
  const o = r ? { actions: /* @__PURE__ */ new Map(), fields: /* @__PURE__ */ new Map() } : /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), l = It;
  try {
    let u;
    Vt = s;
    try {
      u = t();
    } finally {
      Vt = void 0;
    }
    const p = typeof u?.then == "function", w = await vt(await u, 0, [e], o, s);
    if (await b((v) => v.setUiTree(e, w)), !("actions" in o)) Un(e, o);
    else if (!n) {
      const v = _e.get(e);
      v && (v.pane = o);
    }
    if (n) {
      const v = "actions" in o ? o : void 0;
      _e.set(e, { build: t, reads: p ? null : s, pane: v }), It !== l && (p || [...s].some((C) => Oe.get(C) > l)) && (Ne.add(e), Zt());
    }
  } catch (u) {
    if (!("actions" in o)) xr(e, o);
    else if (u instanceof ue && u.code === "Resource_limit")
      throw new RangeError("Pane tree exceeds the size or depth limit.");
    throw u;
  }
}
async function Sr() {
  for (; Ne.size; ) {
    const e = Ne.values().next().value;
    Ne.delete(e);
    const t = _e.get(e);
    try {
      await Pt(e, t.build, !0, !!t.pane);
    } catch (n) {
      t.reads = null, me("error", [n instanceof Error ? n : String(n)]);
    }
  }
  Gt = !1;
}
function Cr(e) {
  let t = e;
  const n = {
    get value() {
      return Vt?.add(n), t;
    },
    set value(r) {
      if (!Object.is(r, t)) {
        t = r, Oe.set(n, ++It);
        for (const [o, s] of _e)
          (!s.reads || s.reads.has(n)) && Ne.add(o);
        Zt();
      }
    }
  };
  return Oe.set(n, It), n;
}
function qe(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), ee(e) > 64 && i("Resource_limit"), e;
}
function U(e, t) {
  for (const n of Object.keys(e))
    if (!t.includes(n))
      throw new ue("Invalid_request", "Unknown UI prop " + n + ". Expected " + t.join(", "));
}
function R(e, t) {
  return Object.freeze({ type: e, ...t });
}
const Hn = [
  "gap",
  "padding",
  "paddingHorizontal",
  "paddingVertical",
  "main",
  "cross",
  "background",
  "borderColor",
  "borderWidth",
  "cornerRadius",
  "shadow",
  "width",
  "maxWidth",
  "height",
  "widthViewport",
  "heightViewport",
  "shrink",
  "children"
], Er = [...Hn, "flexWrap"], Mr = [...Hn, "layout"];
function Pn(e, t, n) {
  if (Array.isArray(t)) return R(e, { children: t });
  if (U(t, e === "row" ? Er : Mr), t.flexWrap !== void 0 && typeof t.flexWrap != "boolean" && !Oe.has(t.flexWrap))
    throw new TypeError("row.flexWrap must be a boolean");
  for (const r of ["width", "maxWidth", "height"]) {
    const o = t[r];
    if (!(o === void 0 || typeof o == "object" && Oe.has(o)) && (typeof o != "number" || !Number.isInteger(o) || o < 1 || o > 4096))
      throw new TypeError(e + "." + r + " must be an integer from 1 to 4096. Omit it to fit the parent.");
  }
  return R(e, { ...t, children: n ?? t.children });
}
function qn(e, t) {
  if (U(t, e === "tab-list" ? ["items", "onSelect", "selected", "heading", "headingActions", "emptyLabel", "onClose", "onReorder"] : ["items", "onSelect"]), !Array.isArray(t.items)) throw new TypeError(e + ".items must be an array");
  if (t.items.length > 512) throw new ue("Resource_limit", e + " accepts at most 512 items");
  if (typeof t.onSelect != "function") throw new TypeError(e + ".onSelect must be a function");
  for (const p of ["onClose", "onReorder"])
    if (t[p] !== void 0 && typeof t[p] != "function")
      throw new TypeError(e + "." + p + " must be a function");
  for (const p of ["selected", "heading", "emptyLabel"])
    if (t[p] !== void 0 && typeof t[p] != "string")
      throw new TypeError(e + "." + p + " must be a string");
  if (t.headingActions !== void 0) {
    if (!t.heading || !Array.isArray(t.headingActions) || t.headingActions.length > 3)
      throw new TypeError("tab-list.headingActions requires a heading and at most three actions");
    for (const p of t.headingActions) {
      if (!p || typeof p.label != "string" || !p.label || typeof p.icon != "string" || !/^[a-z0-9-]{1,64}$/.test(p.icon) || typeof p.onPress != "function")
        throw new TypeError("A heading action requires a label, icon and onPress");
      U(p, ["label", "icon", "onPress"]);
    }
  }
  const r = /* @__PURE__ */ new Set(), o = t.items.map((p, w) => {
    const v = e + ".items[" + w + "]";
    if (!p || typeof p.id != "string" || !p.id || ee(p.id) > 256 || r.has(p.id))
      throw new TypeError(v + ".id must be a unique nonempty string of at most 256 bytes");
    const { id: C, label: B, icon: N } = p;
    if (typeof B != "string" || !B) throw new TypeError(v + ".label must be a nonempty string");
    if (N !== void 0 && (typeof N != "string" || !/^[a-z0-9-]{1,64}$/.test(N)))
      throw new TypeError(v + ".icon must be a lowercase app icon name such as book-2");
    return r.add(C), { id: C, label: B, icon: N };
  }), { onSelect: s, onClose: l, onReorder: u } = t;
  return R(e, {
    ...t,
    items: o,
    onSelect: ({ id: p }) => s(p),
    onClose: l && (({ id: p }) => l(p)),
    onReorder: u && (({ id: p, targetId: w }) => u(p, w))
  });
}
const h = te({
  /** Use for a flashcard question and answer, or details of a selected result.
   * A single action is emphasized. Multiple actions share a two-column grid. */
  actionCard(e) {
    U(e, ["title", "body", "actions"]);
    const { title: t, body: n, actions: r = [] } = e;
    if (typeof t != "string" || !t) throw new TypeError("actionCard.title must be a nonempty string");
    if (n !== void 0 && typeof n != "string") throw new TypeError("actionCard.body must be a string");
    if (!Array.isArray(r)) throw new TypeError("actionCard.actions must be an array");
    const o = [h.text({ content: t, weight: 600 })];
    if (n && o.push(h.text(n)), r.length) {
      const s = r.map(({ label: l, variant: u, onPress: p }, w) => {
        if (typeof l != "string" || !l || typeof p != "function")
          throw new TypeError("actionCard.actions[" + w + "] requires a label and an onPress function");
        return h.button({ label: l, onPress: p, variant: u ?? (r.length === 1 ? "accent" : "default") });
      });
      o.push(s.length === 1 ? s[0] : h.grid({ columns: 2, gap: 6 }, s));
    }
    return h.column({ gap: 12, padding: 8 }, o);
  },
  shortcutDock(e) {
    return qn("shortcut-dock", e);
  },
  /** Use for vertical tabs or selectable search results. Supply emptyLabel for no matches. */
  tabList(e) {
    return qn("tab-list", e);
  },
  /** Root for registerSidebar views. Handles spacing and scrolling, including long results. */
  sidebar(e) {
    if (U(e, ["search", "shortcuts", "content"]), !e.content) throw new TypeError("sidebar.content requires a UI node");
    const t = [e.search, e.shortcuts, e.content].filter((n) => n !== void 0);
    return h.scroll(h.column({ paddingHorizontal: 12, paddingVertical: 10, gap: 12 }, t));
  },
  text(e) {
    return typeof e == "string" ? R("text", { content: e }) : (U(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), R("text", e));
  },
  button(e) {
    if (U(e, ["label", "onPress", "onNavigate", "navigationTarget", "actionKey", "variant", "icon", "children"]), e.navigationTarget !== void 0 && typeof e.navigationTarget != "boolean" && i("Invalid_request"), e.onNavigate !== void 0 && typeof e.onNavigate != "function" && i("Invalid_request"), e.actionKey !== void 0 && (typeof e.actionKey != "string" || !e.actionKey || ee(e.actionKey) > 256) && i("Invalid_request"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !vn.includes(e.variant))
      throw new ue("Invalid_request", "button.variant must be one of " + vn.join(", "));
    return R("button", e);
  },
  searchField(e) {
    if (U(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function") throw new TypeError("searchField.onChange must be a function");
    if (e.onSubmit !== void 0 && typeof e.onSubmit != "function")
      throw new TypeError("searchField.onSubmit must be a function");
    return R("search-field", e);
  },
  input(e) {
    return U(e, ["value", "placeholder", "onChange", "onSubmit", "multiline"]), e.multiline !== void 0 && typeof e.multiline != "boolean" && i("Invalid_request"), typeof e.onChange != "function" && i("Invalid_request"), R("text-input", e);
  },
  checkbox(e) {
    return U(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), R("checkbox", e);
  },
  link(e) {
    return U(e, ["label", "url"]), R("link", e);
  },
  column(e, t) {
    return Pn("column", e, t);
  },
  row(e, t) {
    return Pn("row", e, t);
  },
  grid(e, t) {
    if (Array.isArray(e)) return R("grid", { columns: 1, children: e });
    U(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Oe.has(n)) && i("Invalid_request"), R("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return U(e, ["diameter", "fill", "stroke", "strokeWidth"]), R("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return U(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), R("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? R("overlay", { children: e }) : (U(e, ["alignment", "children"]), R("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return U(e, ["alignment", "child"]), R("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return U(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), R("hoverable", e);
  },
  /** Keep sibling controls mounted as content changes. An end-anchored viewport
   * follows new output until scrolled away. Change resetToken to return to the anchor. */
  viewport(e, t) {
    U(t, ["anchor", "resetToken"]);
    const { anchor: n, resetToken: r } = t;
    return (n !== "start" && n !== "end" || !Number.isInteger(r) || r < 0 || r > 2147483647) && i("Invalid_request"), R("scroll", { child: e, anchor: n, resetToken: r });
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Oe.has(t)) && i("Invalid_request"), R("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return R("divider", {});
  },
  spacer(e) {
    return R("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return R("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? R("canvas", { children: e }) : (U(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), R("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return U(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return U(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return U(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), R("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return U(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), R("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return U(e, ["tex", "display", "color", "fontSize"]), R("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? R("rich-text", { runs: e }) : (U(e, ["runs"]), R("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return U(e, ["key", "group", "child"]), R("drop-target", e);
  },
  dragSource(e) {
    U(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return R("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return U(e, ["uuid", "editable"]), R("block", e);
  }
});
function dt(e, t, n) {
  if (!Me) return Promise.reject(new ue("Unsupported"));
  typeof n != "function" && i("Invalid_request");
  const r = x(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || ee(r.label) > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && i("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (o.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && (ee(r.text) > 8 && i("Invalid_request"), o.text = r.text), r.flip === !0 && (o.flip = !0), typeof r.binding == "string" && (o.binding = r.binding), b(
    (s) => s.registerChrome(
      x(o),
      (l, u) => Ke(l, async () => (await n(u), []))
    )
  );
}
function Or(e) {
  const t = x(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t.kind, r = Object.keys(t);
  if (n === "page") {
    const o = t.title, s = t.uuid;
    if (typeof o == "string" && o.length > 0 && r.length === 2)
      return { kind: n, title: o };
    if (typeof s == "string" && r.length === 2) return { kind: n, uuid: s };
    i("Invalid_request");
  }
  if (n === "block") {
    const o = t.uuid;
    if (typeof o == "string" && r.length === 2) return { kind: n, uuid: o };
    i("Invalid_request");
  }
  if (n === "journal") {
    const o = t.date;
    if (typeof o == "string" && r.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(o))
      return { kind: n, date: o };
    i("Invalid_request");
  }
  i("Invalid_request");
}
const it = /* @__PURE__ */ new Map();
function Se(e, t) {
  typeof t != "function" && i("Invalid_request");
  const n = it.get(e);
  if (n)
    return n.handlers.push(t), n.ready;
  const r = [t], o = b(
    (s) => s.subscribeEvent(
      e,
      (l, u) => Ke(l, async () => {
        const p = x(u);
        for (const w of r) await w(p);
        return [];
      })
    )
  ).catch((s) => {
    throw it.delete(e), s;
  });
  return it.set(e, { ready: o, handlers: r }), o;
}
function qt(e, t) {
  return it.get(e)?.ready ?? Se(e, t);
}
const tt = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function Tr(e) {
  e.length > 24576 && i("Resource_limit");
  let t = "";
  for (let n = 0; n < e.length; n += 3) {
    const r = e[n] << 16 | e[n + 1] << 8 | e[n + 2];
    t += tt[r >>> 18] + tt[r >>> 12 & 63] + (n + 1 < e.length ? tt[r >>> 6 & 63] : "=") + (n + 2 < e.length ? tt[r & 63] : "=");
  }
  return t;
}
function jr(e) {
  (e.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(e)) && i("Invalid_request");
  const t = e.endsWith("==") ? 2 : e.endsWith("=") ? 1 : 0, n = new Uint8Array(e.length / 4 * 3 - t);
  let r = 0, o = 0, s = 0;
  for (let l = 0; l < e.length - t; l++)
    r = r << 6 | tt.indexOf(e[l]), o += 6, o >= 8 && (o -= 8, n[s++] = r >>> o);
  return n;
}
const Ue = /* @__PURE__ */ new Map();
async function zt(e, t) {
  await qt("channel", (o) => {
    typeof o.channelId != "number" && i("Invalid_request");
    const s = Ue.get(o.channelId);
    return (o.type === "exit" || o.type === "error") && Ue.delete(o.channelId), s?.(o);
  });
  const n = x(await b(e));
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = n.channelId;
  return (typeof r != "number" || !Number.isSafeInteger(r) || r === 0 || Ue.has(r)) && i("Invalid_request"), Ue.set(r, t), {
    async write(o) {
      Ue.has(r) || i("Cancelled");
      const s = typeof o != "string";
      s && !(o instanceof Uint8Array) && i("Invalid_request");
      const l = s ? Tr(o) : o;
      ee(l) > 32768 && i("Resource_limit"), await b((u) => u.channelWrite(r, s, l));
    },
    async close() {
      Ue.delete(r) && await b((o) => o.channelClose(r));
    }
  };
}
function Dt(e, t) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(e) || !Array.isArray(t) || t.length > 64 || t.some((n) => typeof n != "string" || n.includes("\0"))) && i("Invalid_request"), [...t];
}
const Rr = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Br = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function xn(e) {
  const t = x(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  for (const u of Object.keys(n))
    ["url", "method", "headers", "body"].includes(u) || i("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && i("Invalid_request"), ee(n.url) > 2048 && i("Resource_limit");
  const o = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Rr.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && i("Invalid_request");
    const u = Object.entries(n.headers);
    u.length > 32 && i("Resource_limit");
    const p = /* @__PURE__ */ new Set();
    for (const [w, v] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(w) || ee(w) > 64 || typeof v != "string" || /[\u0000-\u001f\u007f]/.test(v)) && i("Invalid_request"), ee(v) > 2048 && i("Resource_limit");
      const C = w.toLowerCase();
      (Br.has(C) || p.has(C)) && i("Invalid_request"), p.add(C), s[w] = v;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && i("Invalid_request"), ee(n.body) > 24 * 1024 && i("Resource_limit"));
  const l = { url: n.url, method: o, headers: s };
  return typeof n.body == "string" && (l.body = n.body), x(l);
}
function Nr(e) {
  const t = x(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && i("Invalid_request"), te({
    status: n.status,
    headers: Rn(n.headers),
    body: n.body
  });
}
const st = /* @__PURE__ */ new Map();
function zr(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request");
  const t = e, n = {};
  for (const r of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(r) || i("Invalid_request");
    const o = t[r];
    typeof o != "function" && i("Invalid_request"), r === "onResponse" ? n.onResponse = o : r === "onChunk" ? n.onChunk = o : r === "onDone" ? n.onDone = o : n.onError = o;
  }
  return n;
}
async function Dr(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = st.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Rn(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (st.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (st.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function $n(e, t) {
  const n = x(e), r = t === "popup" ? ["key", "title", "width", "height", "chrome"] : t === "pane" ? ["key", "title", "agentOpen"] : ["key", "title"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || n.agentOpen !== void 0 && typeof n.agentOpen != "boolean" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (ee(n.key) > 64 || ee(n.title) > 128) && i("Resource_limit");
  const o = { key: n.key, title: n.title, kind: t };
  return typeof n.agentOpen == "boolean" && Object.assign(o, { agentOpen: n.agentOpen }), typeof n.width == "number" && (o.width = n.width), typeof n.height == "number" && (o.height = n.height), typeof n.chrome == "string" && (o.chrome = n.chrome), o;
}
async function Qe(e, t, n) {
  typeof t != "function" && i("Invalid_request");
  const r = $n(e, n), o = r.key, s = ke?.workspace?.operations.includes("UI.surfaceActions") ?? !1, l = s ? await Yt(async (u) => {
    (!u || typeof u != "object" || Array.isArray(u) || u.key !== o || typeof u.action != "number") && i("Invalid_request"), await _e.get(o)?.pane?.actions.get(u.action)?.(u.args);
  }) : void 0;
  try {
    const u = l === void 0 ? r : { ...r, actionSlot: l };
    await b((p) => p.registerSurface(u));
  } catch (u) {
    throw l !== void 0 && At([Promise.resolve(l)]), u;
  }
  await Pt(o, t, !0, s);
}
async function Lr(e, t) {
  const n = $n(e, "pane");
  typeof t != "function" && i("Invalid_request");
  const r = ke?.workspace?.operations.includes("UI.paneFactory.v2") ?? !1, o = ke?.workspace?.operations.includes("UI.paneFactory.v3") ?? !1, s = /* @__PURE__ */ new Map(), l = await Yt(async (u) => {
    (!u || typeof u != "object" || Array.isArray(u) || typeof u.key != "string" || !/^:[0-9]+$/.test(u.key)) && i("Invalid_request");
    const p = u.key, w = s.get(p);
    if (r && typeof u.action == "number") {
      w && _e.has(p) && (o && u.action === 0 ? w.update(!0, u.args) : await _e.get(p)?.pane?.actions.get(u.action)?.(u.args));
      return;
    }
    typeof u.opened != "boolean" && i("Invalid_request");
    const v = () => {
      _e.delete(p), Ne.delete(p), r || Un(p, /* @__PURE__ */ new Map());
    };
    if (!u.opened) {
      v(), s.delete(p), w && await w.scope.closePane();
      return;
    }
    if (typeof u.visible == "boolean") {
      if (!w) return;
      if (!u.visible) {
        v(), w.update(!1);
        return;
      }
    } else w && _e.has(p) && i("Invalid_request");
    const B = w?.scope ?? new Wn(Jt);
    try {
      let N = w;
      if (N)
        N.update(!0);
      else {
        const K = /* @__PURE__ */ new Set();
        let L = { visible: !0, focused: !1, size: null };
        const oe = t({
          effect: (ie) => B.effect(ie),
          id: p,
          paneId: typeof u.paneId == "string" ? u.paneId : void 0,
          onClose: (ie) => {
            B.effect(() => ie);
          },
          onViewChange(ie) {
            return o || i("Unsupported"), ie(L), K.add(ie), () => {
              K.delete(ie);
            };
          }
        });
        typeof oe != "function" && i("Invalid_request"), N = { build: oe, scope: B, update(ie, q) {
          if (q && typeof q == "object" && !Array.isArray(q) && typeof q.focused == "boolean" && typeof q.width == "number" && typeof q.height == "number")
            L = { visible: ie, focused: q.focused, size: { width: q.width, height: q.height } };
          else {
            if (ie === L.visible) return;
            L = { visible: ie, focused: !1, size: null };
          }
          for (const H of K)
            try {
              H(L);
            } catch (V) {
              me("error", [V]);
            }
        } };
      }
      await Pt(p, N.build, !0, r), s.set(p, N);
    } catch (N) {
      throw w || await B.closePane(), N;
    }
  });
  try {
    const u = { ...n, instanceSlot: l, ...r ? { instanceVersion: o ? 3 : 2 } : {} };
    await b((p) => p.registerSurface(u));
  } catch (u) {
    throw At([Promise.resolve(l)]), u;
  }
}
function re(e, ...t) {
  const n = x([e, ...t]);
  return b((r) => r.graphSchema(n));
}
const gt = /* @__PURE__ */ new Set();
function Sn(e) {
  typeof e != "function" && i("Invalid_request"), (!ke?.grantedCapabilities.includes("graph_read") || !ke.grantedCapabilities.includes("db_query")) && i("Permission_denied"), it.has("db") || Se("db", async (n) => {
    for (const r of [...gt])
      gt.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return gt.add(t), () => {
    gt.delete(t);
  };
}
let Ur = 0;
const ht = /* @__PURE__ */ new Set();
async function Hr(e, t) {
  const { query: n, limit: r = 64 } = e, o = x(e.inputs ?? []);
  (!n || typeof n != "string" || !Array.isArray(o) || !Number.isInteger(r) || r < 1 || r > 128 || typeof t != "function") && i("Invalid_request"), await qt("query", async (v) => {
    for (const C of [...ht])
      if (ht.has(C))
        try {
          await C(v.reset === !0);
        } catch (B) {
          me("error", [B]);
        }
  });
  const s = ++Ur;
  let l = 0, u = !1;
  const p = async (v) => {
    const C = await b((N) => N.queryWindow([s, v ? 0 : l, r, n, o]));
    if (u || C === null) return;
    const B = C;
    await t(B), l = B.revision;
  }, w = async () => {
    u || (u = !0, ht.delete(p), await b((v) => v.queryWindow([s])));
  };
  try {
    return await p(!0), ht.add(p), w;
  } catch (v) {
    throw await w(), v;
  }
}
async function Ce(e, t, n = "") {
  (typeof t != "string" || !t || typeof n != "string") && i("Invalid_request"), await b((r) => r.workspace(e, t, n));
}
async function Kt() {
  return await b((t) => t.workspace("snapshot", "", ""));
}
const yt = /* @__PURE__ */ new Set();
async function $r(e) {
  typeof e != "function" && i("Invalid_request"), await qt("workspace", async () => {
    if (!yt.size) return;
    const r = await Kt();
    for (const o of yt)
      try {
        await o(r);
      } catch (s) {
        me("error", [s]);
      }
  });
  let t;
  const n = async (r) => {
    const o = JSON.stringify(r);
    o !== t && (await e(r), t = o);
  };
  return await n(await Kt()), yt.add(n), () => {
    yt.delete(n);
  };
}
class Wn {
  constructor(t) {
    this.disposers = /* @__PURE__ */ new Set(), this.closed = !1, this.detach = t?.effect(() => () => this.close());
  }
  effect(t) {
    this.closed && i("Cancelled");
    const n = t();
    typeof n != "function" && i("Invalid_request");
    const r = () => {
      if (this.disposers.delete(r)) return n();
    };
    return this.disposers.add(r), this.closed && r(), r;
  }
  // Pane callbacks can finish asynchronous cleanup while their host is live.
  async closePane() {
    this.closed = !0;
    for (const t of [...this.disposers].reverse())
      try {
        await t();
      } catch (n) {
        me("error", [n]);
      }
    this.detach?.();
  }
  close() {
    this.closed = !0;
    for (const t of [...this.disposers].reverse())
      try {
        t();
      } catch (n) {
        me("error", [n]);
      }
  }
}
const Jt = new Wn(), O = te({
  effect: (e) => Jt.effect(e),
  ready: mr,
  provideModel: zn,
  get baseInfo() {
    return ke || i("Invalid_request"), ke;
  },
  services: te({
    async provide(e, t, n) {
      (!Me || !ke || !Number.isInteger(t) || t < 1 || t > 65535 || !/^[A-Za-z0-9_-]{1,64}$/.test(e) || !Object.keys(n).length) && i("Invalid_request");
      const r = /* @__PURE__ */ new Map();
      for (const [o, s] of Object.entries(n))
        (!/^[A-Za-z0-9_-]{1,64}$/.test(o) || typeof s != "function") && i("Invalid_request"), r.set([ke.id, e, t, o].join("/"), s);
      await b((o) => o.provideService(
        [...r.keys()],
        (s, [l, u]) => Ke(s, async () => {
          const p = r.get(l);
          return p || i("Invalid_request"), x(await Promise.race([s.serviceCancelled(), p(x(u))]));
        })
      ));
    },
    async resolve(e, t, n) {
      const r = (o) => typeof o == "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(o);
      return (typeof e != "string" || !/^[a-zA-Z0-9_.-]{1,128}$/.test(e) || !r(t) || !Number.isInteger(n) || n < 1 || n > 65535) && i("Invalid_request"), Object.freeze({
        async call(o, s) {
          r(o) || i("Invalid_request");
          const l = [e, t, n, o].join("/");
          return x(await b((u) => u.serviceCall(l, s)));
        }
      });
    }
  }),
  Workspace: te({
    snapshot: Kt,
    /** Delivers an initial snapshot. Dispose when the owning view closes. */
    onChanged: $r,
    activateTab: (e) => Ce("activateTab", e),
    closeTab: (e) => Ce("closeTab", e),
    moveTab: (e, t) => Ce("moveTab", e, t),
    newTab: (e) => Ce("newTab", e),
    focusPane: (e) => Ce("focusPane", e),
    closePane: (e) => Ce("closePane", e),
    openPane: (e) => Ce("openPane", qe(e)),
    split: (e) => Ce("split", e),
    addSidebarWidget(e, t) {
      return xe(Qe({ key: e, title: e }, t, "sidebar-widget"));
    },
    /** Supply ordered built-in sections or replace the entire sidebar content
     * with a reactive view. The host keeps the window controls and resize handle. */
    registerSidebar(e, t) {
      return typeof t == "function" ? xe(Qe({ key: e, title: e }, t, "sidebar")) : b((n) => n.registerWorkspaceProvider("sidebar", qe(e), () => t));
    },
    /** Add a short label to each visible tab. The host handles focus, drag and close. */
    registerTabBadge(e, t) {
      return typeof t != "function" && i("Invalid_request"), b((n) => n.registerWorkspaceProvider(
        "workspace.tab",
        qe(e),
        ({ input: r }) => ({ badge: t(r) })
      ));
    },
    registerLayout(e, t) {
      return (!t || typeof t.tabs != "function" || typeof t.arrange != "function" || typeof t.canvas != "function") && i("Invalid_request"), b((n) => n.registerWorkspaceProvider("layout", qe(e), (r) => {
        switch (r.method) {
          case "tabs":
            return t.tabs(r.input);
          case "arrange":
            return t.arrange(r.input);
          case "canvas":
            return t.canvas(r.input);
        }
      }));
    }
  }),
  Flashcards: te({
    addReviewWidget(e, t) {
      return xe(Qe({ key: e, title: e }, t, "review-widget"));
    },
    /** Reorder the native controls without access to the card or its schedule. */
    registerAnswerFooter(e, t) {
      return typeof t != "function" && i("Invalid_request"), b((n) => n.registerWorkspaceProvider(
        "flashcards.answer.footer",
        qe(e),
        ({ input: r }) => t(r)
      ));
    }
  }),
  Editor: te({
    getAllTags: () => re("getAllTags"),
    getAllProperties: () => re("getAllProperties"),
    getTagsByName: (e) => re("getTagsByName", e),
    getTag: (e) => re("getTag", S(e)),
    getTagObjects: (e) => re("getTagObjects", S(e)),
    getProperty: (e) => re("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return re("createTag", e, r);
      const o = x(n);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Bn(s.name);
      return re("createTagWithProperties", e, r, o);
    },
    upsertProperty(e, t = {}, n = {}) {
      return re("upsertProperty", e, t, n);
    },
    removeProperty: (e) => re("removeProperty", e),
    addBlockTag(e, t) {
      return re("addBlockTag", S(e), S(t));
    },
    removeBlockTag(e, t) {
      return re("removeBlockTag", S(e), S(t));
    },
    addTagProperty(e, t) {
      return re("addTagProperty", S(e), S(t));
    },
    removeTagProperty(e, t) {
      return re("removeTagProperty", S(e), S(t));
    },
    addTagExtends(e, t) {
      return re("addTagExtends", S(e), S(t));
    },
    removeTagExtends(e, t) {
      return re("removeTagExtends", S(e), S(t));
    },
    setPropertyNodeTags(e, t) {
      return re("setPropertyNodeTags", S(e), t);
    },
    addPropertyValueChoices(e, t) {
      return re("addPropertyValueChoices", S(e), t.map(S));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return Se("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await b((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = S(e), o = yr(t), s = hr(n);
      return b((l) => l.insertBatchBlock(r, o, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = S(e), o = Ee(t), s = _n(n);
      return b(
        (l) => l.insertPageBlock(r, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = S(e), o = Ee(t), s = _n(n);
      return b(
        (l) => l.insertPageBlock(r, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = S(e), r = nt(t, !0);
      return b((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = S(e), r = nt(t);
      return b((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = S(e), o = Ee(t), s = x(n);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: l = {}, ...u } = s, p = nt(l), w = Nt(u);
      return b(
        (v) => v.createBlockWithProperties(r, o, w, p)
      );
    },
    getCurrentPageBlocksTree() {
      return b((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return b((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = S(e), r = jn(t);
      return b((o) => o.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = S(e);
      return b((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return b((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), b((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = S(e);
      return b((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = S(e);
      return b((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = S(e);
      return b((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = S(e), o = S(t), s = x(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([l, u]) => !["before", "children"].includes(l) || typeof u != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), b((l) => l.moveBlock(r, o, s));
    },
    createPage(e, t, n = {}) {
      const r = Ee(e), o = x(n);
      if (r.trim() || i("Invalid_request"), t !== void 0) {
        const s = x(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, l] of Object.entries(o))
        s === "customUUID" ? (typeof l != "string" && i("Invalid_request"), Nt({ customUUID: l })) : s === "redirect" ? l !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return b((s) => s.createPage(r, o));
    },
    renamePage(e, t) {
      const n = S(e), r = Ee(t);
      return r.trim() || i("Invalid_request"), b((o) => o.renamePage(n, r));
    },
    deletePage(e) {
      const t = S(e);
      return b((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = S(e);
      return b((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = S(e);
      return b((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await b((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await b((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => b((e) => e.getCurrentBlock()),
    getCurrentPage: () => b((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = kn(t), r = S(e);
      return b(
        (o) => n ? o.getBlockTree(r) : o.getBlock(r)
      );
    },
    getPage(e, t) {
      kn(t) && i("Unsupported");
      const n = S(e);
      return b((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = S(e);
      return b((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = S(e), o = Ee(t), s = Nt(n);
      return b((l) => l.insertBlock(r, o, s));
    },
    updateBlock(e, t, n = {}) {
      const r = S(e), o = Ee(t), s = x(n);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && i("Unsupported"), u !== "properties" && i("Invalid_request");
      const l = "properties" in s ? s.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && i("Invalid_request"), Object.keys(l).length > 32 && i("Resource_limit");
      for (const [u, p] of Object.entries(l))
        wt(u), p !== null && !["string", "number", "boolean"].includes(typeof p) && i("Unsupported");
      return b(
        (u) => u.updateBlock(
          r,
          o,
          l
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const o = S(e), s = wt(t), l = x(n);
      if (l === null && i("Invalid_request"), Array.isArray(l) || r?.reset || r?.entityId) {
        const u = x(r ?? {});
        for (const [p, w] of Object.entries(u))
          (!["reset", "entityId"].includes(p) || typeof w != "boolean") && i("Invalid_request");
        return re(
          "assignProperty",
          o,
          s,
          Array.isArray(l) ? l : [l],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof l != "string" && typeof l != "number" && typeof l != "boolean" && i("Unsupported"), pr(r, ["reset", "entityId"], !0), b((u) => u.upsertBlockProperty(o, s, l));
    },
    removeBlockProperty(e, t) {
      const n = S(e), r = wt(t);
      return b((o) => o.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = S(e);
      return b((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return dt("block-context-menu", e, t);
    }
  }),
  DB: te({
    watchQuery: Hr,
    onChanged: Sn,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Sn(({ blocks: n, txData: r, txMeta: o }) => {
        const s = n.find((l) => l.uuid === e);
        if (s) return t(s, r, o);
      });
    },
    q: In,
    datascriptQuery: In,
    querySimple: Pr
  }),
  state: Cr,
  ui: h,
  useSettingsSchema(e) {
    if (!Me) return Promise.reject(new ue("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((n) => {
      const r = x(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && i("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && i("Invalid_request"), r;
    });
    return b((n) => n.useSettingsSchema(t));
  },
  Settings: te({
    async all() {
      const e = await b((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await b((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const n = x(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && i("Unsupported"), b((r) => r.updateSetting(e, n));
    }
  }),
  Terminal: te({
    async open(e, t) {
      const n = Dt(e, t);
      await b((r) => r.terminalOpen(e, n));
    }
  }),
  Process: te({
    async exec(e, t) {
      const n = Dt(e, t), r = x(await b((o) => o.processExec(e, n)));
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.stdout != "string" || typeof r.stderr != "string" || typeof r.code != "number" || !Number.isInteger(r.code)) && i("Invalid_request"), { stdout: r.stdout, stderr: r.stderr, code: r.code };
    },
    async spawn(e, t, n = {}) {
      const r = Dt(e, t), { onStdout: o, onStderr: s, onExit: l, onError: u } = n, p = await zt((w) => w.processSpawn(e, r), (w) => {
        if (w.type === "stdout" && typeof w.data == "string") return o?.(w.data);
        if (w.type === "stderr" && typeof w.data == "string") return s?.(w.data);
        if (w.type === "exit" && typeof w.code == "number") return l?.(w.code);
        if (w.type === "error") return u?.(new ue("Runtime_failure"));
      });
      return te({ write: (w) => p.write(w), close: p.close });
    }
  }),
  Network: te({
    async connectWebSocket(e, t) {
      (typeof e != "string" || typeof t?.onMessage != "function") && i("Invalid_request");
      const { onOpen: n, onMessage: r, onClose: o, onError: s } = t, l = await zt((u) => u.socketConnect(e), (u) => {
        if (u.type === "open") return n?.();
        if (u.type === "text" && typeof u.data == "string") return r(u.data);
        if (u.type === "binary" && typeof u.data == "string") return r(jr(u.data));
        if (u.type === "exit") return o?.();
        if (u.type === "error") return s?.(new ue("Runtime_failure"));
      });
      return te({ send: l.write, close: l.close });
    },
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = xn(e);
      return Nr(await b((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = xn(e), r = zr(t);
      await qt("network", Dr);
      const o = x(await b((l) => l.networkFetchStream(n)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return st.set(s, r), te({
        streamId: s,
        async cancel() {
          st.delete(s), await b((l) => l.networkCancelStream(s));
        }
      });
    }
  }),
  UI: te({
    /** Register before publishing a column with this key. Requires editor-command. */
    registerLayout(e, t) {
      return (!t || typeof t.widths != "function" || typeof t.layout != "function") && i("Invalid_request"), b((n) => n.registerWorkspaceProvider("ui.layout", qe(e), (r) => r.method === "widths" ? t.widths(r.input) : t.layout(r.input)));
    },
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await b((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && i("Invalid_request");
      const o = await b((l) => l.showToast(e, r)), s = x(o);
      return typeof s.key == "string" ? s.key : "";
    },
    async setTree(e, t) {
      const n = qe(e), r = _e.get(n);
      await Pt(n, () => t, !1, !!r?.pane);
    },
    /* a popup surface floats anchored below the toolbar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    popup(e, t) {
      return xe(Qe(e, t, "popup"));
    },
    /** Add a searchable, restorable destination to the workspace. All
     * openings of this surface share its reactive state. */
    pane(e, t) {
      return xe(Qe(e, t, "pane"));
    },
    /** Create state once per opening. Switching tabs does not close the pane. */
    paneFactory(e, t) {
      return xe(Lr(e, t));
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await b((n) => n.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && i("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
        for (const n of ["x", "y", "width", "height"])
          (typeof t[n] != "number" || !Number.isFinite(t[n])) && i("Invalid_request");
        (t.width < 0 || t.height < 0) && i("Invalid_request");
      }
      await b((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = qe(e);
      (typeof t != "string" || t.length === 0 || ee(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await b((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = qe(e);
      (typeof t != "string" || t.length === 0 || ee(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await b((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return Se("key", e);
    }
  }),
  App: te({
    async onInterval(e, t) {
      return (!Number.isInteger(e) || e < 500 || e > 6e4 || typeof t != "function") && i("Invalid_request"), (await zt((r) => r.channelTimer(e), (r) => {
        if (r.type === "tick") return t();
      })).close;
    },
    navigate(e) {
      return b((t) => t.navigate(Or(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return b((e) => e.navigateBack());
    },
    navigateForward() {
      return b((e) => e.navigateForward());
    },
    /* Chrome contributions are activation-time registrations, same
       lifecycle as editor commands: the callback slot is stashed by the
       host and fired when the toolbar item is clicked or the shortcut
       is pressed. Icons are semantic names from the host icon set, not
       arbitrary assets; `text` substitutes a short text glyph for the
       vector icon (mutually exclusive with `icon`), and `flip` mirrors
       the icon horizontally for contributions whose original asset was
       CSS-flipped. Shortcut bindings follow the modifiers+key
       grammar and lose to host-reserved bindings. */
    registerToolbarItem(e, t) {
      return dt("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return dt("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return dt("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return Se("settings", e);
    },
    onThemeModeChanged(e) {
      return Se("theme", e);
    },
    onGraphChanged(e) {
      return Se("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return Se("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = x(await b((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: te({
    registerEditorCommand(e, t) {
      if (!Me) return Promise.reject(new ue("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const n = x(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (ee(n.key) > 64 || ee(n.label) > 128) && i("Resource_limit");
      const r = { key: n.key, label: n.label };
      return b(
        (o) => o.registerEditorCommand(
          r,
          (s) => Ke(s, async () => {
            const l = await t();
            return x(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: O });
Object.defineProperty(globalThis, "console", {
  value: te({
    log: (...e) => me("info", e),
    info: (...e) => me("info", e),
    warn: (...e) => me("warn", e),
    error: (...e) => me("error", e),
    debug: (...e) => me("debug", e)
  })
});
async function Fn() {
  for (; ; ) {
    for (; Ve.size; ) await Promise.allSettled([...Ve]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Ve.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Ke(e, t) {
  Fe && i("Invalid_request"), Fe = e;
  try {
    const n = await t();
    return Zt(), await Fn(), n;
  } finally {
    try {
      for (; rt.length; ) {
        const n = rt.shift();
        await b((r) => r.log(n.level, n.text));
      }
      if (We) {
        const n = We;
        We = 0, await b(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      rt.length = 0, Ft = 0, We = 0, Fe = null;
    }
  }
}
async function ho(e) {
  if (Me && i("Invalid_request"), kt) return [];
  Me = !0;
  try {
    return await Ke(e, async () => {
      ke = br(await b((n) => n.getPluginInfo())), e.onDispose && await e.onDispose(() => (Jt.close(), null)), kt = !0;
      const t = [];
      for (const n of Wt.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(ke);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), ot.size && await Nn(), await Fn(), [];
    });
  } catch (t) {
    for (const n of Wt.splice(0))
      n.reject(t);
    throw t;
  } finally {
    Me = !1;
  }
}
const Ge = 96, Be = 180, Wr = 14, Fr = 360, Vr = 64, Gr = 24, Kr = 240, Xr = 640, Yr = 320, Cn = 240, Zr = 1120, Jr = 680, Qr = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, eo = /^(?:\d{4}[-_/]\d{2}[-_/]\d{2}|\d{4}年\d{1,2}月\d{1,2}日|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?,\s+\d{4})$/i, to = 0.35;
function no(e) {
  return eo.test(e.trim());
}
function Lt(e) {
  return 0.65 + Math.max(0, Math.min(1, e)) * 1;
}
const ro = "border", oo = "primary", io = "#3b82f6", En = "#10b981", Mn = "#f59e0b", On = "#8b5cf6", so = "#0ea5e9", ao = "border", co = "background", lo = "foreground", pt = "background", pe = "card", be = "border", et = "foreground", de = "muted-foreground", Tn = "primary", Ut = "destructive", Ht = 5;
function He(e) {
  return typeof e == "string" ? e : "";
}
function $t(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function uo(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function fo(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Vn(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function Gn(e, t, n, r, o = {}) {
  const s = e.length, l = o.distanceScale ?? 1, u = [...e].sort((q, H) => (t[H] ?? 0) - (t[q] ?? 0) || q.localeCompare(H));
  if (o.gridLayout) {
    const q = r && e.includes(r) ? [r, ...u.filter((ae) => ae !== r)] : u, H = Math.max(1, Math.ceil(Math.sqrt(s))), V = Math.max(1, Math.ceil(s / H)), se = Math.round(96 * l), A = -((H - 1) * se) / 2, Z = -((V - 1) * se) / 2;
    return q.map((ae, I) => {
      const E = I % H, z = Math.floor(I / H);
      return {
        id: ae,
        title: ae,
        degree: t[ae] ?? 0,
        x: A + E * se,
        y: Z + z * se,
        radius: 5 + Math.min(11, Math.sqrt(t[ae] ?? 0) * 2.3) + (ae === r ? 2 : 0)
      };
    });
  }
  const p = fo(uo(e.join("|"))), w = /* @__PURE__ */ new Map();
  e.forEach((q, H) => w.set(q, H));
  const v = r && w.has(r) ? r : "", C = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, s))))), B = u.filter((q) => q !== v).slice(0, C), N = new Set(B), K = /* @__PURE__ */ new Map();
  B.forEach((q, H) => {
    K.set(q, Math.PI * 2 * H / Math.max(1, B.length) - Math.PI / 2);
  });
  const L = /* @__PURE__ */ new Map();
  for (const q of n)
    L.has(q.source) || L.set(q.source, []), L.has(q.target) || L.set(q.target, []), L.get(q.source).push(q.target), L.get(q.target).push(q.source);
  const oe = (165 + Math.sqrt(s) * 12) * l, ie = (310 + Math.sqrt(s) * 18) * l;
  return e.map((q, H) => {
    let V = 0, se = 0;
    if (q !== v)
      if (N.has(q)) {
        const A = K.get(q) ?? 0;
        V = Math.cos(A) * oe, se = Math.sin(A) * oe;
      } else {
        const A = L.get(q) ?? [];
        let Z = "", ae = -1;
        for (const Te of A) {
          const ge = t[Te] ?? 0;
          K.has(Te) && ge > ae && (Z = Te, ae = ge);
        }
        const I = Z ? K.get(Z) ?? 0 : Math.PI * 2 * (H * 0.61803398875 % 1), E = (p() - 0.5) * (Z ? 0.44 : 0.2), z = (p() - 0.5) * 80 * l, G = Math.min(50, Math.sqrt(Math.max(0, t[q] ?? 0)) * 9) * l, J = ie + z - G, ze = I + E;
        V = Math.cos(ze) * J, se = Math.sin(ze) * J;
      }
    return {
      id: q,
      title: q,
      degree: t[q] ?? 0,
      x: V,
      y: se,
      radius: 5 + Math.min(11, Math.sqrt(t[q] ?? 0) * 2.3) + (q === v ? 2 : 0)
    };
  });
}
function $e(e, t, n) {
  return h.button({ label: e, variant: t ? "primary" : "ghost", onPress: n });
}
function bt() {
  return h.row({ width: 1, height: 18, background: be }, []);
}
function go(e, t, n, r, o, s, l, u = 0, p, w = {}) {
  const v = {}, C = {}, B = /* @__PURE__ */ new Map();
  for (const [I, E, z, G] of e) {
    if (!E || !G || E === G) continue;
    v[E] = I || E, v[G] = z || G;
    const J = Vn(E, G);
    B.has(J) || (B.set(J, { id: J, source: E, target: G }), C[E] = (C[E] ?? 0) + 1, C[G] = (C[G] ?? 0) + 1);
  }
  if (t && !v[t] && (v[t] = n || t, C[t] = C[t] ?? 0), l)
    for (const [I, E] of l) C[I] = E;
  const N = [...B.values()], K = /* @__PURE__ */ new Map();
  for (const I of N)
    K.has(I.source) || K.set(I.source, []), K.has(I.target) || K.set(I.target, []), K.get(I.source).push(I.target), K.get(I.target).push(I.source);
  let L = /* @__PURE__ */ new Set();
  const oe = /* @__PURE__ */ new Map();
  if (r === "local") {
    t && L.add(t), oe.set(t, 0);
    let I = [t];
    for (let E = 0; E < o; E += 1) {
      const z = [];
      for (const G of I)
        for (const J of K.get(G) ?? [])
          L.has(J) || (L.add(J), oe.set(J, E + 1), z.push(J));
      I = z;
    }
  } else
    for (const I of Object.keys(v)) L.add(I);
  if (!(w.showJournals !== !1))
    for (const I of [...L])
      r === "local" && I === t || no(v[I] ?? "") && L.delete(I);
  const q = s.trim().toLowerCase();
  if (q) {
    const I = /* @__PURE__ */ new Set();
    for (const E of L)
      if ((v[E] ?? "").toLowerCase().includes(q)) {
        I.add(E);
        for (const z of K.get(E) ?? []) I.add(z);
      }
    L = I;
  }
  const H = L.size;
  let V = p ? [...L].filter((I) => p.has(I)) : [...L];
  if (!p && V.length > Ge) {
    const I = (E, z) => E === t ? -1 : z === t ? 1 : (C[z] ?? 0) - (C[E] ?? 0) || (v[E] ?? "").localeCompare(v[z] ?? "");
    if (r === "local" && o === 2) {
      const E = V.filter((ge) => oe.get(ge) === 2).sort(I).slice(0, Gr), z = new Set(E), G = /* @__PURE__ */ new Set();
      for (const ge of E) {
        const at = (K.get(ge) ?? []).filter((ct) => oe.get(ct) === 1 && L.has(ct)).sort(I)[0];
        at && G.add(at);
      }
      const J = [...G].sort(I), ze = Ge - E.length - J.length, Te = V.filter((ge) => !z.has(ge) && !G.has(ge)).sort(I).slice(0, Math.max(0, ze));
      V = [...J, ...Te, ...E];
    } else
      V = V.sort(I).slice(0, Ge);
  }
  const se = new Set(V);
  let A = N.filter((I) => se.has(I.source) && se.has(I.target));
  const Z = A.length;
  if (A.length > Be) {
    const I = /* @__PURE__ */ new Set();
    if (r === "local" && o === 2)
      for (const z of V) {
        if (oe.get(z) !== 2) continue;
        const G = A.find((J) => J.source === z && oe.get(J.target) === 1 || J.target === z && oe.get(J.source) === 1);
        G && I.add(G.id);
      }
    const E = /* @__PURE__ */ new Map();
    A.forEach((z, G) => {
      E.set(z.id, (C[z.source] ?? 0) + (C[z.target] ?? 0) - G * 1e-4);
    }), A.sort((z, G) => Number(I.has(G.id)) - Number(I.has(z.id)) || (E.get(G.id) ?? 0) - (E.get(z.id) ?? 0)), A = A.slice(0, Be);
  }
  const ae = Gn(V, C, A, t, {
    gridLayout: w.gridLayout,
    distanceScale: w.distanceScale
  });
  for (const I of ae)
    I.title = v[I.id] ?? I.id, I.distance = oe.get(I.id);
  return {
    nodes: ae,
    edges: A,
    centerId: t,
    totalNodes: Math.max(H, u),
    totalEdges: Z,
    truncated: H > ae.length || Z > A.length,
    mode: r,
    depth: o,
    query: s
  };
}
O.ready(async () => {
  const e = O.state(null), t = O.state(!1), n = O.state(""), r = O.state("local"), o = O.state(1), s = O.state(""), l = O.state(!1), u = O.state(!1), p = O.state(to), w = O.state(!1), v = O.state(""), C = O.state(null);
  let B = !1, N = !1, K = null, L = /* @__PURE__ */ new Map(), oe = /* @__PURE__ */ new Map(), ie = [];
  function q(a) {
    if (K === a)
      return { adjacency: L, nodeById: oe, sortedNodeIds: ie };
    const c = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map();
    for (const d of a.nodes) f.set(d.id, d);
    for (const d of a.edges)
      c.has(d.source) || c.set(d.source, /* @__PURE__ */ new Set()), c.has(d.target) || c.set(d.target, /* @__PURE__ */ new Set()), c.get(d.source).add(d.target), c.get(d.target).add(d.source);
    const y = [...a.nodes].sort((d, g) => g.degree - d.degree || d.title.localeCompare(g.title)).map((d) => d.id);
    return K = a, L = c, oe = f, ie = y, { adjacency: c, nodeById: f, sortedNodeIds: y };
  }
  const H = O.state(null), V = O.state(1), se = O.state(0), A = { offsetX: 180, offsetY: 80, scale: 1 }, Z = { width: Zr, height: Jr };
  let ae = !1, I = null, E = null;
  async function z() {
    try {
      const a = await O.App.getHostInfo(), c = a?.viewport;
      typeof c?.width == "number" && c.width > 0 && (Z.width = c.width), typeof c?.height == "number" && c.height > 0 && (Z.height = c.height), ae = a?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function G(a, c = "") {
    return `[:find (sample ${a} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?tp :block/name ?tn]
      ${c}
      [(tuple ?sp ?tp) ?edge]]`;
  }
  function J(a) {
    let c = "";
    for (const f of a)
      f === "\\" || f === '"' ? c += `\\${f}` : f === `
` ? c += "\\n" : f === "\r" ? c += "\\r" : f === "	" ? c += "\\t" : c += f;
    return `"${c}"`;
  }
  function ze(a) {
    let c = [""];
    for (const f of a) {
      const y = f.toLowerCase(), d = f.toUpperCase();
      f.codePointAt(0) > 127 && y !== d && c.length * 2 <= 16 ? c = [
        ...c.map((m) => m + y),
        ...c.map((m) => m + d)
      ] : c = c.map((m) => m + y);
    }
    return [...new Set(c)];
  }
  function Te(a) {
    const c = a.trim().toLowerCase();
    return c ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${ze(c).flatMap((d) => {
      const g = J(d);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const ge = 160, at = 4, ct = 2;
  function xt(a, c) {
    return a < c ? `${a}->${c}` : `${c}->${a}`;
  }
  function Kn(a, c) {
    return a[0] - c[0] || a[1] - c[1];
  }
  function Qt(a) {
    return typeof a == "string" ? a : a && typeof a == "object" && typeof a.uuid == "string" ? a.uuid : "";
  }
  function en(a, c) {
    if (typeof a == "number" && Number.isFinite(a)) {
      c.push(a);
      return;
    }
    if (Array.isArray(a))
      for (const f of a) en(f, c);
  }
  async function Xn(a) {
    if (!Qr.test(a)) return null;
    const c = await O.DB.datascriptQuery(`[:find ?page
      :where
      [?page :block/uuid #uuid "${a}"]]`), f = [];
    return en(c, f), f[0] ?? null;
  }
  function Yn(a, c, f = ge, y) {
    const d = a === "outgoing" ? "?sp" : "?tp", g = a === "outgoing" ? `[?b :block/page ?sp]
        [?b :block/refs ?tp]` : `[?b :block/refs ?tp]
        [?b :block/page ?sp]`, m = c ? `[(tuple ${c[0]} ${c[1]}) ?floor]
        [(> ?edge ?floor)]` : "", k = y !== void 0 && Number.isFinite(y) ? `[(not= ?sp ${Math.trunc(y)})]
        [(not= ?tp ${Math.trunc(y)})]` : "";
    return `[:find (min ${f} ?edge)
      :with ?b
      :in $ [${d} ...]
      :where
      ${g}
      [?tp :block/name ?tn]
      [(tuple ?sp ?tp) ?edge]
      ${k}
      ${m}]`;
  }
  function St(a, c) {
    if (Array.isArray(a)) {
      if (a.length === 2 && typeof a[0] == "number" && typeof a[1] == "number") {
        c.push([a[0], a[1]]);
        return;
      }
      for (const f of a) St(f, c);
    }
  }
  function tn(a) {
    const c = [];
    St(a, c);
    const f = /* @__PURE__ */ new Set(), y = [];
    for (const [d, g] of c) {
      if (d === g) continue;
      const m = xt(d, g);
      f.has(m) || (f.add(m), y.push([d, g]));
    }
    return y;
  }
  async function Zn(a) {
    return tn(await O.DB.datascriptQuery(a));
  }
  function Jn(a, c) {
    const f = /* @__PURE__ */ new Set(), y = [], d = Math.max(a.length, c.length);
    for (let g = 0; g < d; g += 1)
      for (const m of [a[g], c[g]]) {
        if (!m) continue;
        const k = xt(m[0], m[1]);
        f.has(k) || (f.add(k), y.push(m));
      }
    return y;
  }
  async function nn(a, c, f, y = ge, d) {
    const g = [...new Set(a.filter((D) => Number.isFinite(D)))];
    if (!g.length) return { pairs: [], rawCount: 0 };
    const m = Yn(c, f, y, d), k = [];
    if (St(await O.DB.datascriptQuery(m, g), k), !k.length) return { pairs: [], rawCount: 0 };
    const P = [...k].sort(Kn);
    return {
      pairs: tn(k),
      rawCount: k.length,
      after: P[P.length - 1]
    };
  }
  async function Xe(a, c, f = [], y = Be, d = ge, g) {
    const m = [...new Set(a.filter((Y) => Number.isFinite(Y)))];
    if (!m.length) return [];
    const k = new Set(m), P = new Set((f.length ? f : m).filter((Y) => Number.isFinite(Y))), T = Math.max(y, Math.min(960, y * (c === "both" ? ct : at)));
    let $ = [], ce = [], we, he, W = !1, X = c === "both", ye = [];
    const Q = ([Y, je]) => {
      const Ye = P.has(Y), jt = P.has(je);
      return c === "both" ? k.has(Y) && k.has(je) : c === "outside" ? Ye !== jt : !0;
    };
    let ne = 0;
    for (; (!W || !X) && ye.length < T && ne < y; ) {
      if (!W) {
        const Y = await nn(m, "outgoing", we, d, g);
        $ = lt($, Y.pairs), we = Y.after, W = Y.rawCount < d;
      }
      if (!X) {
        const Y = await nn(m, "incoming", he, d, g);
        ce = lt(ce, Y.pairs), he = Y.after, X = Y.rawCount < d;
      }
      ye = Jn($, ce), ne = ye.reduce((Y, je) => Y + (Q(je) ? 1 : 0), 0);
    }
    return ye.filter(Q).slice(0, y);
  }
  function lt(...a) {
    const c = /* @__PURE__ */ new Set(), f = [];
    for (const y of a)
      for (const d of y) {
        const g = xt(d[0], d[1]);
        c.has(g) || (c.add(g), f.push(d));
      }
    return f;
  }
  const Qn = `[:find ?title ?uuid ?page
    :in $ [?page ...]
    :where
    [?page :block/title ?title]
    [?page :block/uuid ?uuid]]`;
  function rn(a, c) {
    if (Array.isArray(a)) {
      if (a.length >= 3 && typeof a[0] == "string" && typeof a[2] == "number" && Qt(a[1])) {
        c.push([a[0], a[1], a[2]]);
        return;
      }
      for (const f of a) rn(f, c);
    }
  }
  async function er(a, c) {
    const f = /* @__PURE__ */ new Map(), y = [...new Set(a.filter((g) => Number.isFinite(g)))], d = [];
    for (const g of y) {
      const m = c?.get(g);
      m ? f.set(g, m) : d.push(g);
    }
    for (let g = 0; g < d.length; g += Cn) {
      const m = d.slice(g, g + Cn), k = [];
      rn(await O.DB.datascriptQuery(Qn, m), k);
      for (const [P, D, T] of k) {
        const $ = Qt(D), ce = { title: P || $ || String(T), uuid: $ };
        f.set(T, ce), c?.set(T, ce);
      }
    }
    return f;
  }
  async function De(a, c = [], f) {
    const y = new Set(c);
    for (const [m, k] of a)
      y.add(m), y.add(k);
    const d = await er([...y], f), g = /* @__PURE__ */ new Map();
    for (const [m, k] of d)
      k.uuid && g.set(k.uuid, m);
    return {
      rows: a.map(([m, k]) => {
        const P = d.get(m), D = d.get(k);
        return [
          P?.title || String(m),
          P?.uuid || "",
          D?.title || String(k),
          D?.uuid || ""
        ];
      }),
      pages: d,
      entitiesByUuid: g
    };
  }
  async function tr(a, c = [], f) {
    return (await De(a, c, f)).rows;
  }
  function Ct(...a) {
    const c = /* @__PURE__ */ new Set(), f = [];
    for (const y of a)
      for (const d of y) {
        const g = Vn(d[1], d[3]);
        c.has(g) || (c.add(g), f.push(d));
      }
    return f;
  }
  function nr(a, c) {
    const f = /* @__PURE__ */ new Map();
    for (const y of a)
      y[1] === c && y[3] !== c ? f.set(y[3], y[2] || y[3]) : y[3] === c && y[1] !== c && f.set(y[1], y[0] || y[1]);
    return [...f.entries()].map(([y, d]) => ({ id: y, title: d })).sort((y, d) => y.title.localeCompare(d.title) || y.id.localeCompare(d.id));
  }
  function rr(a, c = []) {
    const f = new Set(c);
    for (const [y, d] of a)
      f.add(y), f.add(d);
    return [...f];
  }
  let Ae = null;
  async function or(a, c, f, y) {
    if (Ae?.centerId === a && Ae.centerEntity === c && Ae.scanLimit >= f) {
      for (const [k, P] of Ae.pages) y.set(k, P);
      return Ae;
    }
    const d = await Xe([c], "either", [], f), g = await De(d, [c], y), m = {
      centerId: a,
      centerEntity: c,
      scanLimit: f,
      rows: g.rows,
      pages: g.pages,
      direct: nr(g.rows, a),
      entityIds: rr(d, [c])
    };
    return Ae = m, m;
  }
  async function ir(a, c, f) {
    const y = /* @__PURE__ */ new Map(), d = await or(a, f, c === 1 ? Kr : Xr, y), g = d.rows, m = new Map(d.pages), k = /* @__PURE__ */ new Map(), P = (Q) => {
      for (const [ne, Y] of Q)
        m.set(ne, Y), Y.uuid && k.set(Y.uuid, ne);
    };
    P(d.pages);
    const D = (Q) => ({ rows: Q, pages: m, entitiesByUuid: k });
    if (!g.length) return D(g);
    const T = d.entityIds, $ = new Set(T), ce = T.filter((Q) => Q !== f);
    if (c === 1) {
      const Q = await Xe(ce.slice(0, Ge), "both"), ne = await De(Q, [], y);
      return P(ne.pages), D(Ct(g, ne.rows));
    }
    const we = await Xe(ce, "either", [], Fr, ge, f), he = we.filter(([Q, ne]) => $.has(Q) && $.has(ne)).slice(0, Be), W = we.filter(([Q, ne]) => $.has(Q) !== $.has(ne)).slice(0, Be), X = await De(he, [], y), ye = await De(W, [], y);
    return P(X.pages), P(ye.pages), D(Ct(g, X.rows, ye.rows));
  }
  function sr(a, c) {
    const f = new Set(c), y = [], d = [];
    for (const g of a) {
      const m = f.has(g[0]), k = f.has(g[1]);
      m && k ? y.push(g) : (m || k) && d.push(g);
    }
    return lt(y, d).slice(0, Be);
  }
  async function on(a, c) {
    const f = await Zn(G(Yr, Te(c))), y = /* @__PURE__ */ new Map();
    for (const [T, $] of f)
      y.set(T, (y.get(T) ?? 0) + 1), y.set($, (y.get($) ?? 0) + 1);
    const d = [...y.entries()].sort((T, $) => $[1] - T[1] || T[0] - $[0]).slice(0, Ge).map(([T]) => T);
    a !== null && !d.includes(a) && (d.length >= Ge ? d[d.length - 1] = a : d.push(a));
    const g = sr(f, d), m = c.trim() ? await Xe(d, "both") : [], k = lt(m, g).slice(0, Be), P = await De(k, d), D = /* @__PURE__ */ new Map();
    for (const [T, $] of y) {
      const ce = P.pages.get(T)?.uuid;
      ce && D.set(ce, $);
    }
    return { rows: P.rows, degrees: D, scannedNodes: y.size };
  }
  async function fe(a = {}) {
    if (t.value) {
      B = !0, N = N || !!a.allowAutoFallback;
      return;
    }
    let c = r.value;
    const f = o.value, y = s.value.trim(), d = !!a.allowAutoFallback;
    t.value = !0, n.value = "";
    try {
      let g = C.value?.id ?? "", m = C.value?.title ?? "";
      if (!g) {
        let W = await O.Editor.getCurrentPage();
        const X = W?.page?.id;
        X != null && (W = await O.Editor.getPage(X)), g = He(W?.uuid) || He(W?.name) || He(W?.title), m = He(W?.title) || He(W?.originalName) || He(W?.name) || "Current page";
      }
      const k = await Xn(g);
      let P = c === "global" ? await on(k, y) : null, D = !P && k !== null ? await ir(g, f, k) : null;
      if (c === "local" && d && !y && (!D || D.rows.length === 0)) {
        const W = await on(k, "");
        W.rows.length > 0 ? (c = "global", r.value = "global", P = W, D = null, v.value = g ? "No links on current page · showing global graph" : "No active page · showing global graph") : v.value = "";
      } else (!d || c === "local") && (v.value = "");
      let T = P ? P.rows : D?.rows ?? [];
      const $ = g || T[0]?.[1] || "", ce = (W = l.value) => ({
        showJournals: W,
        gridLayout: u.value,
        distanceScale: Lt(p.value)
      }), we = (W, X, ye = l.value) => go(W, $, m, c, f, y, P?.degrees, P?.scannedNodes ?? 0, X, ce(ye));
      let he = we(T);
      if (!l.value && !y && he.nodes.length === 0 && T.length > 0 && (l.value = !0, he = we(T, void 0, !0), v.value || (v.value = "Only journal links found · showing journals")), D && f === 2) {
        const W = he.nodes.filter((X) => X.distance === 2).map((X) => D.entitiesByUuid.get(X.id)).filter((X) => typeof X == "number");
        if (W.length) {
          const X = await Xe(W, "both", [], Vr), ye = await tr(X, [], new Map(D.pages)), Q = Ct(T, ye);
          Q.length !== T.length && (T = Q, he = we(T, new Set(he.nodes.map((ne) => ne.id))));
        }
      }
      if (B) return;
      e.value = he, H.value = null, await z(), Ot(!1);
    } catch (g) {
      n.value = g instanceof Error ? g.message : String(g);
    } finally {
      if (t.value = !1, B) {
        const g = N;
        B = !1, N = !1, await fe({ allowAutoFallback: g });
      }
    }
  }
  function Et() {
    return s.value = "", fe();
  }
  function Mt() {
    const a = e.value;
    if (!a || a.nodes.length === 0) return;
    const c = {}, f = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map();
    for (const g of a.nodes)
      c[g.id] = g.degree, f.set(g.id, g.title), y.set(g.id, g.distance);
    const d = Gn(
      a.nodes.map((g) => g.id),
      c,
      a.edges,
      a.centerId,
      { gridLayout: u.value, distanceScale: Lt(p.value) }
    );
    for (const g of d)
      g.title = f.get(g.id) ?? g.id, g.distance = y.get(g.id);
    e.value = { ...a, nodes: d }, Ot(!0);
  }
  function Ot(a = !0) {
    const c = e.value;
    if (!c || c.nodes.length === 0) return;
    let f = 1 / 0, y = -1 / 0, d = 1 / 0, g = -1 / 0;
    for (const D of c.nodes)
      f = Math.min(f, D.x), y = Math.max(y, D.x), d = Math.min(d, D.y), g = Math.max(g, D.y);
    const m = Math.max(120, y - f + 260), k = Math.max(120, g - d + 220), P = Math.max(0.25, Math.min(1.8, Math.min(Z.width / m, Z.height / k)));
    A.scale = P, A.offsetX = (Z.width - (f + y) * P) / 2, A.offsetY = (Z.height - (d + g) * P) / 2, V.value = A.scale >= 1.15 ? 2 : A.scale >= 0.7 ? 1 : 0, a && (se.value += 1);
  }
  function sn(a) {
    const c = A.scale, f = Math.min(3.2, Math.max(0.25, c * a));
    if (Math.abs(f - c) < 1e-4) return;
    const y = Z.width / 2, d = Z.height / 2, g = (y - A.offsetX) / c, m = (d - A.offsetY) / c;
    A.scale = f, A.offsetX = y - g * f, A.offsetY = d - m * f;
    const k = f >= 1.15 ? 2 : f >= 0.7 ? 1 : 0;
    V.value !== k && (V.value = k), se.value += 1;
  }
  function ar(a) {
    H.value = a.id, A.offsetX = Z.width / 2 - a.x * A.scale, A.offsetY = Z.height / 2 - a.y * A.scale, se.value += 1;
  }
  function cr(a, c) {
    const f = e.value;
    if (!f) return null;
    let y = null, d = 1 / 0;
    for (const g of f.nodes) {
      const m = Math.hypot(g.x - a, g.y - c), k = Math.max(12, g.radius + 5);
      m <= k && m < d && (y = g, d = m);
    }
    return y;
  }
  function lr(a) {
    const c = a;
    if (!c || typeof c.x != "number" || typeof c.y != "number") return;
    const f = cr(c.x, c.y);
    if (c.type === "down") {
      I = { x: c.x, y: c.y, id: f?.id ?? null };
      return;
    }
    if (c.type !== "move" && c.type === "up" && I) {
      const y = Math.hypot(c.x - I.x, c.y - I.y), d = f?.id ?? null, g = I.id;
      if (I = null, y < 7 && d && d === g) {
        H.value = d;
        const m = Date.now();
        E?.id === d && m - E.at < 450 ? (E = null, O.App.navigate({ kind: "page", uuid: d })) : E = { id: d, at: m };
      }
    }
  }
  function ur(a) {
    const c = a;
    if (!c || typeof c.deltaY != "number") return;
    const f = A.scale, y = Math.abs(c.deltaY), d = y >= 20 ? y / 100 : y, g = Math.min(2, d) * Math.sign(c.deltaY), m = Math.min(3.2, Math.max(0.25, f * Math.exp(g * 0.18)));
    if (Math.abs(m - f) < 1e-4) return;
    const k = typeof c.x == "number" ? c.x : 0, P = typeof c.y == "number" ? c.y : 0, D = A.offsetX + k * f, T = A.offsetY + P * f;
    A.scale = m, A.offsetX = D - k * m, A.offsetY = T - P * m;
    const $ = m >= 1.15 ? 2 : m >= 0.7 ? 1 : 0;
    V.value !== $ ? V.value = $ : se.value += 1;
  }
  await O.UI.pane({ key: "main", title: "Graph View", agentOpen: !0 }, () => {
    se.value;
    const a = e.value, c = Z.width < 560, f = Math.max(120, Math.floor(Z.width) - 24), y = Math.min(340, f);
    if (!a && !t.value && !n.value)
      return h.overlay([
        h.column({ background: pt, heightViewport: 1 }, []),
        h.align({
          alignment: "center",
          child: h.column({
            gap: 10,
            padding: 20,
            width: Math.min(320, f),
            cross: "center",
            background: pe,
            borderColor: be,
            borderWidth: 1,
            cornerRadius: 14,
            shadow: !0
          }, [
            h.text({ content: "Graph View", size: 16, weight: 700, color: et, align: "center" }),
            h.text({ content: "Explore page connections in your Logseq graph.", size: 12, color: de, align: "center", lineHeight: 17 }),
            h.button({ label: "Load graph", variant: "primary", onPress: () => void fe({ allowAutoFallback: !0 }) })
          ])
        })
      ]);
    if (!a && t.value)
      return h.overlay([
        h.column({ background: pt, heightViewport: 1 }, []),
        h.align({
          alignment: "center",
          child: h.column({
            gap: 8,
            padding: 18,
            width: Math.min(300, f),
            cross: "center",
            background: pe,
            borderColor: be,
            borderWidth: 1,
            cornerRadius: 14,
            shadow: !0
          }, [
            h.text({ content: "Scanning relationships…", size: 15, weight: 700, color: et, align: "center" }),
            h.text({ content: "Large graphs open progressively.", size: 12, color: de, align: "center", lineHeight: 16 })
          ])
        })
      ]);
    const d = [], g = a ? q(a) : null, m = g?.adjacency ?? /* @__PURE__ */ new Map(), k = g?.nodeById ?? /* @__PURE__ */ new Map();
    if (a && g) {
      const j = [], le = [];
      let Ze = 0;
      const cn = (_, F, M, ve) => {
        _.length && (d.push(h.path({
          key: `${ve}-batch-${Ze}`,
          x: 0,
          y: 0,
          commands: [..._],
          stroke: F,
          strokeWidth: M
        })), _.length = 0, Ze += 1);
      }, ln = () => cn(j, ro, 1, "edge"), un = () => cn(le, oo, 2, "active-edge"), Pe = H.value, fn = Pe ? m.get(Pe) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), dn = V.value >= 2 ? Wr : 10, gn = new Set(g.sortedNodeIds.slice(0, dn));
      for (const _ of a.edges) {
        const F = k.get(_.source), M = k.get(_.target);
        if (!F || !M) continue;
        Pe !== null && (_.source === Pe || _.target === Pe) ? (le.push(
          { type: "move", x: F.x, y: F.y },
          { type: "line", x: M.x, y: M.y }
        ), le.length >= 240 && un()) : (j.push(
          { type: "move", x: F.x, y: F.y },
          { type: "line", x: M.x, y: M.y }
        ), j.length >= 240 && ln());
      }
      ln(), un();
      const hn = k.get(a.centerId);
      let yn = hn?.x ?? 0;
      !hn && a.nodes.length > 0 && (yn = a.nodes.reduce((_, F) => _ + F.x, 0) / a.nodes.length);
      const pn = [a.centerId, Pe, H.value].filter(
        (_) => !!(_ && k.has(_))
      ), fr = [
        ...[...fn].sort((_, F) => (k.get(F)?.degree ?? 0) - (k.get(_)?.degree ?? 0)),
        ...gn
      ].filter((_) => !pn.includes(_)), Le = /* @__PURE__ */ new Map(), Rt = [], bn = 22, wn = (_) => {
        const F = _.id === a.centerId, M = $t(_.title, 24), ve = Math.max(40, Array.from(M).length * 7 + 16), Re = !F && _.x < yn, Je = F ? _.x - ve / 2 : Re ? _.x - _.radius - 10 - ve : _.x + _.radius + 10, Ie = F ? _.y + _.radius + 10 : _.y - bn / 2;
        return { x: Je, y: Ie, width: ve, height: bn, text: M };
      }, dr = (_) => {
        const M = _.x - 4, ve = _.y - 4, Re = _.x + _.width + 4, Je = _.y + _.height + 4;
        return Rt.some((Ie) => M < Ie.x2 && Re > Ie.x1 && ve < Ie.y2 && Je > Ie.y1);
      };
      for (const _ of pn) {
        if (Le.has(_)) continue;
        const F = k.get(_);
        if (!F) continue;
        const M = wn(F);
        Le.set(_, M), Rt.push({ x1: M.x, y1: M.y, x2: M.x + M.width, y2: M.y + M.height });
      }
      for (const _ of fr) {
        if (Le.size >= dn) break;
        if (Le.has(_)) continue;
        const F = k.get(_);
        if (!F) continue;
        const M = wn(F);
        dr(M) || (Le.set(_, M), Rt.push({ x1: M.x, y1: M.y, x2: M.x + M.width, y2: M.y + M.height }));
      }
      for (const _ of a.nodes) {
        const F = _.id === a.centerId, M = _.id === Pe || _.id === H.value, ve = Pe !== null && fn.has(_.id), Re = Pe !== null && !M && !ve, Je = gn.has(_.id), Ie = F ? Mn : M ? so : ve ? En : Je ? On : io, ut = Math.max(6, Math.round(_.radius * 2));
        if (!Re && (F || M)) {
          const Bt = ut + (M ? 14 : 9);
          d.push(h.positioned({
            key: `halo-${_.id}`,
            x: _.x - Bt / 2,
            y: _.y - Bt / 2,
            child: h.circle({ diameter: Bt, fill: `${Ie}24`, stroke: `${Ie}55`, strokeWidth: 1 })
          }));
        }
        d.push(h.positioned({
          key: `node-${_.id}`,
          x: _.x - ut / 2,
          y: _.y - ut / 2,
          child: h.circle({
            diameter: ut,
            fill: Re ? ao : Ie,
            stroke: M ? lo : co,
            strokeWidth: M ? 2 : 1.5
          })
        }));
        const ft = Le.get(_.id);
        ft && d.push(h.positioned({
          key: `label-${_.id}`,
          x: ft.x,
          y: ft.y,
          child: h.row({
            paddingHorizontal: 7,
            paddingVertical: 2,
            background: pe,
            borderColor: M ? Tn : be,
            borderWidth: 1,
            cornerRadius: 6
          }, [
            h.text({
              content: ft.text,
              size: F ? 12 : 11,
              weight: F || M ? 700 : 500,
              color: Re ? de : et,
              lineHeight: 15
            })
          ])
        }));
      }
    }
    const P = a?.nodes.find((j) => j.id === H.value) ?? null, T = (P ? [...m.get(P.id) ?? []] : []).map((j) => k.get(j)).filter((j) => !!j).sort((j, le) => le.degree - j.degree || j.title.localeCompare(le.title)), $ = (j) => {
      r.value !== j && (r.value = j, j === "global" && (C.value = null), v.value = "", fe({ allowAutoFallback: !1 }));
    }, ce = (j) => {
      o.value !== j && (o.value = j, fe({ allowAutoFallback: !1 }));
    }, we = [
      $e("Local", r.value === "local", () => $("local")),
      $e("Global", r.value === "global", () => $("global"))
    ], he = [
      $e("1 hop", o.value === 1, () => ce(1)),
      $e("2 hops", o.value === 2, () => ce(2))
    ], W = h.searchField({
      value: s.value,
      placeholder: "Filter pages…",
      onChange: (j) => {
        s.value = String(j?.value ?? "");
      },
      onSubmit: () => void fe({ allowAutoFallback: !1 })
    }), X = [
      h.button({ label: "−", variant: "ghost", onPress: () => sn(0.8) }),
      h.button({ label: "+", variant: "ghost", onPress: () => sn(1.25) }),
      h.button({ label: "Fit", variant: "ghost", onPress: () => void z().then(() => Ot()) })
    ], ye = h.button({
      label: t.value ? "…" : "↻",
      variant: "ghost",
      onPress: () => {
        Ae = null, fe({ allowAutoFallback: !1 });
      }
    }), Q = n.value || (a ? `${a.nodes.length} nodes · ${a.edges.length} links${a.truncated ? " · ranked" : ""} · ${Math.round(A.scale * 100)}%` : t.value ? "Scanning graph…" : ""), ne = v.value ? h.row({
      gap: 8,
      paddingHorizontal: 10,
      paddingVertical: 5,
      cross: "center",
      background: pe,
      borderColor: be,
      borderWidth: 1,
      cornerRadius: 10,
      shadow: !0,
      maxWidth: f
    }, [
      h.text({ content: v.value, size: 11, color: de, lineHeight: 15 }),
      h.button({ label: "✕", variant: "ghost", onPress: () => {
        v.value = "";
      } })
    ]) : null, Y = [
      h.checkbox({
        checked: l.value,
        label: "Show journals",
        onToggle: (j) => {
          l.value = !!(j?.checked ?? !l.value), fe({ allowAutoFallback: !1 });
        }
      }),
      h.row({ gap: 6, cross: "center", main: "space-between" }, [
        h.text({ content: "Layout", size: 11, weight: 600, color: de, lineHeight: 14 }),
        h.row({ gap: 4, cross: "center" }, [
          $e("Radial", !u.value, () => {
            u.value && (u.value = !1, Mt());
          }),
          $e("Grid", u.value, () => {
            u.value || (u.value = !0, Mt());
          })
        ])
      ]),
      h.column({ gap: 4 }, [
        h.row({ main: "space-between", cross: "center" }, [
          h.text({ content: "Link distance", size: 11, weight: 600, color: de, lineHeight: 14 }),
          h.text({ content: `${Math.round(Lt(p.value) * 100)}%`, size: 11, color: de, lineHeight: 14 })
        ]),
        h.slider({
          value: p.value,
          label: "Link distance",
          onChange: (j) => {
            const le = typeof j?.value == "number" ? j.value : Number(j?.value);
            Number.isFinite(le) && (p.value = Math.max(0, Math.min(1, le)), Mt());
          }
        })
      ])
    ], je = c ? h.align({
      alignment: "top-trailing",
      child: h.column({ padding: 12, gap: 8, cross: "end", maxWidth: f }, [
        h.row({
          gap: 4,
          paddingHorizontal: 6,
          paddingVertical: 4,
          cross: "center",
          background: pe,
          borderColor: be,
          borderWidth: 1,
          cornerRadius: 10,
          shadow: !0
        }, [
          ...we,
          bt(),
          h.button({
            label: w.value ? "Hide controls" : "Show controls",
            variant: w.value ? "primary" : "ghost",
            onPress: () => {
              w.value = !w.value;
            }
          })
        ]),
        ...w.value ? [
          h.column({
            gap: 8,
            padding: 10,
            width: y,
            background: pe,
            borderColor: be,
            borderWidth: 1,
            cornerRadius: 12,
            shadow: !0
          }, [
            ...r.value === "local" ? [h.row({ gap: 4, cross: "center" }, he)] : [],
            h.row({ gap: 6, cross: "center" }, [
              W,
              h.button({ label: t.value ? "Loading…" : "Apply", variant: "primary", onPress: () => void fe({ allowAutoFallback: !1 }) })
            ]),
            h.divider(),
            ...Y,
            h.divider(),
            h.row({ gap: 4, cross: "center", flexWrap: !0 }, [
              ...a?.query ? [h.button({ label: "Clear filter", variant: "outline", onPress: Et })] : [],
              ...X,
              ye
            ]),
            ...Q ? [h.text({ content: Q, size: 11, color: n.value ? Ut : de, lineHeight: 15 })] : []
          ])
        ] : [],
        ...ne ? [ne] : []
      ])
    }) : h.align({
      alignment: "top-leading",
      child: h.column({ padding: 12, gap: 8, cross: "start", maxWidth: f }, [
        h.row({ gap: 8, cross: "center", flexWrap: !0, maxWidth: f }, [
          h.row({
            gap: 4,
            paddingHorizontal: 6,
            paddingVertical: 4,
            cross: "center",
            background: pe,
            borderColor: be,
            borderWidth: 1,
            cornerRadius: 10,
            shadow: !0
          }, [
            ...we,
            ...r.value === "local" ? [bt(), ...he] : [],
            bt(),
            ...X,
            ye,
            bt(),
            h.button({
              label: "Display",
              variant: w.value ? "primary" : "ghost",
              onPress: () => {
                w.value = !w.value;
              }
            })
          ]),
          h.row({
            gap: 6,
            paddingHorizontal: 6,
            paddingVertical: 4,
            cross: "center",
            background: pe,
            borderColor: be,
            borderWidth: 1,
            cornerRadius: 10,
            shadow: !0
          }, [
            W,
            h.button({ label: t.value ? "Loading…" : "Apply", variant: "primary", onPress: () => void fe({ allowAutoFallback: !1 }) }),
            ...a?.query ? [h.button({ label: "Clear filter", variant: "ghost", onPress: Et })] : []
          ])
        ]),
        ...w.value ? [
          h.column({
            gap: 8,
            padding: 12,
            width: Math.min(260, f),
            background: pe,
            borderColor: be,
            borderWidth: 1,
            cornerRadius: 12,
            shadow: !0
          }, Y)
        ] : [],
        ...ne ? [ne] : []
      ])
    }), Ye = (j, le) => h.row({ gap: 5, cross: "center" }, [
      h.circle({ diameter: 8, fill: j }),
      h.text({ content: le, size: 11, color: de, lineHeight: 14 })
    ]), jt = P ? h.column({
      gap: 8,
      padding: 12,
      width: Math.min(300, y),
      background: pe,
      borderColor: Tn,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      h.row({ main: "space-between", cross: "center", gap: 6 }, [
        h.text({ content: $t(P.title, 34), size: 14, weight: 700, color: et, lineHeight: 18 }),
        h.button({ label: "✕", variant: "ghost", onPress: () => {
          H.value = null;
        } })
      ]),
      h.text({
        content: `${P.degree} references · ${T.length} visible neighbors` + (typeof P.distance == "number" && a?.mode === "local" ? P.distance === 0 ? " · center" : ` · ${P.distance} hop${P.distance > 1 ? "s" : ""}` : ""),
        size: 11,
        color: de,
        lineHeight: 14
      }),
      h.row({ gap: 6, flexWrap: !0 }, [
        h.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void O.App.navigate({ kind: "page", uuid: P.id })
        }),
        ...a && (a.mode === "global" || P.id !== a.centerId) ? [
          h.button({
            label: "Local graph",
            variant: "outline",
            onPress: () => {
              C.value = { id: P.id, title: P.title }, r.value = "local", v.value = "", fe({ allowAutoFallback: !1 });
            }
          })
        ] : []
      ]),
      ...T.length > 0 ? [
        h.divider(),
        h.text({ content: "Connected pages", size: 11, weight: 600, color: de, lineHeight: 14 }),
        h.column({ gap: 2 }, [
          ...T.slice(0, Ht).map(
            (j) => h.button({
              label: $t(j.title, 28),
              variant: "ghost",
              onPress: () => ar(j)
            })
          ),
          ...T.length > Ht ? [
            h.text({
              content: `+${T.length - Ht} more connected`,
              size: 10,
              color: de,
              lineHeight: 14
            })
          ] : []
        ])
      ] : []
    ]) : h.column({
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
      background: pe,
      borderColor: be,
      borderWidth: 1,
      cornerRadius: 10,
      shadow: !0
    }, [
      h.row({ gap: 10, cross: "center", flexWrap: !0 }, [
        Ye(Mn, "Current"),
        Ye(On, "Hub"),
        Ye(En, "Neighbor")
      ]),
      h.text({ content: "Drag to pan · scroll to zoom · click a node", size: 10, color: de, lineHeight: 13 })
    ]);
    if (!a || a.nodes.length === 0)
      return h.overlay([
        h.column({ background: pt, heightViewport: 1 }, []),
        h.align({
          alignment: "center",
          child: h.column({
            gap: 8,
            padding: 18,
            width: y,
            cross: "center",
            background: pe,
            borderColor: be,
            borderWidth: 1,
            cornerRadius: 14,
            shadow: !0
          }, [
            h.text({
              content: n.value ? "Could not load the graph" : a?.query ? "No matching pages" : "No connected pages",
              size: 15,
              weight: 700,
              color: et,
              align: "center"
            }),
            h.text({
              content: n.value || (a?.query ? "Try another title or clear the filter." : "Link two pages in Logseq to see how they connect."),
              size: 12,
              color: n.value ? Ut : de,
              align: "center",
              lineHeight: 17
            }),
            ...n.value ? [h.button({ label: "Retry", variant: "primary", onPress: () => void fe({ allowAutoFallback: !1 }) })] : a?.query ? [h.button({ label: "Clear filter", variant: "primary", onPress: Et })] : r.value === "local" ? [h.button({
              label: "Explore global graph",
              variant: "primary",
              onPress: () => (r.value = "global", v.value = "", fe({ allowAutoFallback: !1 }))
            })] : []
          ])
        }),
        je
      ]);
    const an = !c && Q ? h.align({
      alignment: "bottom-trailing",
      child: h.column({ padding: 12 }, [
        h.row({
          paddingHorizontal: 10,
          paddingVertical: 6,
          background: pe,
          borderColor: be,
          borderWidth: 1,
          cornerRadius: 10,
          shadow: !0
        }, [
          h.text({ content: Q, size: 11, color: n.value ? Ut : de, lineHeight: 14 })
        ])
      ])
    }) : null;
    return h.overlay([
      h.canvas({
        children: d,
        background: pt,
        offsetX: A.offsetX,
        offsetY: A.offsetY,
        scale: A.scale,
        panEnabled: !0,
        ...ae ? { zoomEnabled: !0 } : { onWheel: ur },
        onPointer: lr,
        onViewport: (j) => {
          const le = j;
          if (!le || typeof le.offsetX != "number") return;
          A.offsetX = le.offsetX, A.offsetY = le.offsetY ?? A.offsetY, A.scale = le.scale ?? A.scale;
          const Ze = A.scale >= 1.15 ? 2 : A.scale >= 0.7 ? 1 : 0;
          V.value !== Ze && (V.value = Ze);
        }
      }),
      je,
      h.align({ alignment: "bottom-leading", child: h.column({ padding: 12 }, [jt]) }),
      ...an ? [an] : []
    ]);
  });
  async function Tt() {
    C.value = null, r.value = "local";
    try {
      const a = await O.Workspace.snapshot();
      let c = null;
      for (const f of a.tabs ?? []) {
        for (const y of f.panes ?? [])
          if (y.title === "Graph View" || y.id.includes("graph-view")) {
            c = y.id;
            break;
          }
        if (c) break;
      }
      c ? await O.Workspace.focusPane(c) : await O.Workspace.openPane("main");
    } catch {
    }
    await fe({ allowAutoFallback: !0 });
  }
  await O.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    Tt
  ), await O.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    Tt
  ), await O.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    Tt
  ), O.DB.onChanged(() => {
    Ae = null;
  }), O.App.onGraphChanged(() => {
    Ae = null, C.value = null, e.value && fe({ allowAutoFallback: !0 });
  });
});
export {
  ho as run
};
