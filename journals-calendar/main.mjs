const et = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "assets",
  "network",
  "local_services"
], tt = [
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
class D extends Error {
  constructor(t, n) {
    super(n ? t + ": " + n : t), this.code = t, this.name = "PluginError";
  }
}
const jt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new D(e);
}
function q(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && i("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function p(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function o(s) {
    const c = q(s);
    return n += c, (c > 32768 || n > 65536) && i("Resource_limit"), s;
  }
  function a(s, c) {
    if ((++t > 4096 || c > 16 || (n += 16) > 65536) && i("Resource_limit"), s === null) return null;
    if (typeof s == "boolean") return s;
    if (typeof s == "string") return o(s);
    if (typeof s == "number")
      return Number.isFinite(s) || i("Invalid_request"), s;
    (typeof s != "object" || r.has(s)) && i("Invalid_request");
    const u = Array.isArray(s), f = Object.getPrototypeOf(s);
    (u ? f !== Array.prototype : f !== Object.prototype && f !== null) && i("Invalid_request"), r.add(s);
    try {
      const d = Object.getOwnPropertyDescriptors(s);
      if (Reflect.ownKeys(d).some((I) => typeof I != "string") && i("Invalid_request"), u)
        return s.length > 4096 && i("Resource_limit"), Object.keys(d).length !== s.length + 1 && i("Invalid_request"), Array.from({ length: s.length }, (I, _) => {
          const S = d[String(_)];
          return (!S || !("value" in S)) && i("Invalid_request"), a(S.value, c + 1);
        });
      const m = /* @__PURE__ */ Object.create(null);
      for (const I of Object.keys(d)) {
        const _ = d[I];
        "value" in _ || i("Invalid_request"), _.value !== void 0 && (m[o(I)] = a(_.value, c + 1));
      }
      return m;
    } finally {
      r.delete(s);
    }
  }
  return a(e, 0);
}
function g(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return p(e), e.length || i("Invalid_request"), e;
  const t = p(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function nt(e) {
  if (e === void 0) return !1;
  const t = p(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function St(e) {
  typeof e != "string" && i("Invalid_request"), p(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function j(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && i("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function ht(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function xe(e) {
  const t = p(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && i("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function fe(e, t = !1) {
  const n = p(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && i("Resource_limit");
  for (const [o, a] of r)
    ue(o), a === null ? t || i("Invalid_request") : typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported");
  return Object.fromEntries(r);
}
function Tt(e) {
  const t = p(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && i("Invalid_request"), n === "keepUUID" && r && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ot(e) {
  const t = p(e);
  let n = 0, r = 0;
  const o = (a) => {
    ++n > 32 && i("Resource_limit"), (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request");
    for (const c of Object.keys(a))
      (c === "uuid" || c === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(c) || i("Invalid_request");
    typeof a.content != "string" && i("Invalid_request");
    const s = fe(
      "properties" in a ? a.properties : {}
    );
    return r += Object.keys(s).length, r > 32 && i("Resource_limit"), "children" in a && !Array.isArray(a.children) && i("Invalid_request"), {
      content: Y(a.content),
      properties: s,
      children: Array.isArray(a.children) ? a.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function rt(e) {
  const t = p(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && i("Invalid_request"), fe("properties" in t ? t.properties : {});
}
function ue(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), q(e) > 64 && i("Resource_limit"), e;
}
function Y(e) {
  return typeof e != "string" && i("Invalid_request"), p(e);
}
function Dt(e, t, n = !1) {
  if (e === void 0) return;
  const r = p(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  for (const [o, a] of Object.entries(r))
    t.includes(o) || i("Invalid_request"), n && typeof a != "boolean" && i("Invalid_request"), (!n || a !== !1) && i("Unsupported");
}
function Ct(e) {
  const t = e.grantedCapabilities;
  Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > et.length || t.some((r) => !et.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request");
  const n = e.workspace;
  return n !== void 0 && (!Number.isSafeInteger(n?.version) || n.version < 1 || !Array.isArray(n.operations) || n.operations.some((r) => typeof r != "string") || n.granted !== t.includes("editor_command")) && i("Invalid_request"), j({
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
let oe = null, K = null, Ae = !1, X = !1;
const ie = /* @__PURE__ */ new Set(), ze = [], de = [];
let Ne = 0;
function N(e) {
  return ie.add(e), Promise.prototype.then.call(
    e,
    () => ie.delete(e),
    () => ie.delete(e)
  ), e;
}
class xt extends Promise {
  then(t, n) {
    return N(super.then(t, n));
  }
}
function l(e) {
  if (!oe) return Promise.reject(new D("Invalid_request"));
  const t = e(oe).catch((n) => {
    throw typeof n == "string" && jt.has(n) ? new D(n) : n;
  });
  return N(t);
}
const ye = /* @__PURE__ */ new Map();
function pt() {
  return W("external-model", ({ key: e, payload: t }) => {
    if (typeof e == "string" && (typeof t == "string" || t === null))
      return ye.get(e)?.(t);
  });
}
function bt(e) {
  const t = !ye.size;
  for (const [n, r] of Object.entries(e))
    typeof r == "function" && ye.set(n, r);
  return t && ye.size && Ae && !X && pt(), w;
}
function Et(e, t) {
  if (typeof e == "function") t = e;
  else if (e && typeof e == "object")
    bt(e);
  else if (e !== void 0)
    return Promise.reject(new D("Unsupported"));
  return t !== void 0 && typeof t != "function" ? Promise.reject(new D("Unsupported")) : Ae ? t === void 0 ? Promise.resolve() : Promise.reject(new D("Unsupported")) : new xt(
    (n, r) => ze.push({ callback: t, resolve: n, reject: r })
  );
}
const Bt = 32, Mt = 8192, Rt = 2048;
let re = 0;
function Ut(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(p(e));
  } catch (t) {
    if (t instanceof D) return `<${t.code}>`;
    throw t;
  }
}
function zt(e, t) {
  let n = 0, r = "";
  for (const o of e) {
    const a = o.codePointAt(0);
    if (a >= 55296 && a <= 57343) continue;
    const s = a < 128 ? 1 : a < 2048 ? 2 : a < 65536 ? 3 : 4;
    if (n + s > t) break;
    r += o, n += s;
  }
  return r;
}
function B(e, t) {
  if (de.length >= Bt) {
    re++;
    return;
  }
  const n = zt(
    t.map(Ut).join(" "),
    Rt
  ), r = q(n);
  if (Ne + r > Mt) {
    re++;
    return;
  }
  Ne += r, de.push({ level: e, text: n });
}
function ot(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const n = p({ query: e, inputs: t });
  return l(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function Nt(e) {
  const t = p(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && i("Unsupported");
  return l((n) => n.querySimple(t));
}
const Fe = /* @__PURE__ */ new Map(), qe = /* @__PURE__ */ new Map(), Ie = /* @__PURE__ */ new Map();
function wt(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function He(e) {
  return l(
    (t) => t.allocateCallback(
      (n, r) => pe(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Wt(e, t, n) {
  const r = wt(e);
  n.set(r, t);
  let o = qe.get(r);
  return o || (o = He((a) => {
    const s = Fe.get(r);
    if (s) return s(a);
  }), qe.set(r, o)), o;
}
function vt(e) {
  Fe.delete(e);
  const t = qe.get(e);
  return t ? (qe.delete(e), t) : null;
}
function Se(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((n) => n.releaseCallbacks(t))).catch(
    (t) => B("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Kt(e, t) {
  const n = Ie.get(e), r = [];
  for (const o of t.keys())
    if (!n || !n.has(o)) {
      const a = vt(o);
      a && r.push(a);
    }
  Se(r);
}
function mt(e, t) {
  const n = [];
  for (const r of [...Ie.get(e) ?? []])
    if (!t.has(r)) {
      const o = vt(r);
      o && n.push(o);
    }
  for (const [r, o] of t) Fe.set(r, o);
  t.size === 0 ? Ie.delete(e) : Ie.set(e, new Set(t.keys())), Se(n);
}
let it = 0;
async function _e(e, t, n, r, o) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && V.has(e))
    return o.add(e), _e(e.value, t, n, r, o);
  if (typeof e == "function") {
    if ("actions" in r) {
      if (r.actions.size >= 1024)
        throw new RangeError("A pane can have at most 1024 actions. Render fewer rows at once.");
      const a = wt(n);
      if (r.fields.has(a)) throw new RangeError("Duplicate button actionKey in one surface.");
      const s = M.get(n[0])?.pane?.fields.get(a) ?? ++it;
      return r.fields.set(a, s), r.actions.set(s, e), { slot: s };
    }
    return { slot: await Wt(n, e, r) };
  }
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return q(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const a = [];
    for (let s = 0; s < e.length; s++)
      a.push(await _e(e[s], t + 1, [...n, String(s)], r, o));
    return a;
  }
  if (typeof e == "object") {
    const a = Object.getPrototypeOf(e);
    a !== Object.prototype && a !== null && i("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const c of Object.keys(e)) {
      q(c) > 128 && i("Resource_limit");
      const u = e[c];
      if (u === void 0 || c === "actionKey" && e.type === "button") continue;
      let f = [...n, c];
      if (c === "onPress") {
        const d = e.actionKey;
        f = typeof d == "string" ? [n[0], "button", d] : [n[0], "press", String(++it)];
      }
      s[c] = await _e(u, t + 1, f, r, o);
    }
    return s;
  }
  i("Invalid_request");
}
const M = /* @__PURE__ */ new Map(), ee = /* @__PURE__ */ new Set();
let We, Pe = 0;
const V = /* @__PURE__ */ new WeakMap();
let Ke = !1;
function Le() {
  !oe || Ke || !ee.size || (Ke = !0, N(Promise.resolve().then($t)));
}
async function Te(e, t, n = !1, r = !1) {
  const o = r ? { actions: /* @__PURE__ */ new Map(), fields: /* @__PURE__ */ new Map() } : /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), s = Pe;
  try {
    let c;
    We = a;
    try {
      c = t();
    } finally {
      We = void 0;
    }
    const u = typeof c?.then == "function", f = await _e(await c, 0, [e], o, a);
    if (await l((d) => d.setUiTree(e, f)), !("actions" in o)) mt(e, o);
    else if (!n) {
      const d = M.get(e);
      d && (d.pane = o);
    }
    if (n) {
      const d = "actions" in o ? o : void 0;
      M.set(e, { build: t, reads: u ? null : a, pane: d }), Pe !== s && (u || [...a].some((m) => V.get(m) > s)) && (ee.add(e), Le());
    }
  } catch (c) {
    if (!("actions" in o)) Kt(e, o);
    else if (c instanceof D && c.code === "Resource_limit")
      throw new RangeError("Pane tree exceeds the size or depth limit.");
    throw c;
  }
}
async function $t() {
  for (; ee.size; ) {
    const e = ee.values().next().value;
    ee.delete(e);
    const t = M.get(e);
    try {
      await Te(e, t.build, !0, !!t.pane);
    } catch (n) {
      t.reads = null, B("error", [n instanceof Error ? n : String(n)]);
    }
  }
  Ke = !1;
}
function Ft(e) {
  let t = e;
  const n = {
    get value() {
      return We?.add(n), t;
    },
    set value(r) {
      if (!Object.is(r, t)) {
        t = r, V.set(n, ++Pe);
        for (const [o, a] of M)
          (!a.reads || a.reads.has(n)) && ee.add(o);
        Le();
      }
    }
  };
  return V.set(n, Pe), n;
}
function z(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), q(e) > 64 && i("Resource_limit"), e;
}
function k(e, t) {
  for (const n of Object.keys(e))
    if (!t.includes(n))
      throw new D("Invalid_request", "Unknown UI prop " + n + ". Expected " + t.join(", "));
}
function b(e, t) {
  return Object.freeze({ type: e, ...t });
}
const kt = [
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
], Ht = [...kt, "flexWrap"], Lt = [...kt, "layout"];
function at(e, t, n) {
  if (Array.isArray(t)) return b(e, { children: t });
  if (k(t, e === "row" ? Ht : Lt), t.flexWrap !== void 0 && typeof t.flexWrap != "boolean" && !V.has(t.flexWrap))
    throw new TypeError("row.flexWrap must be a boolean");
  for (const r of ["width", "maxWidth", "height"]) {
    const o = t[r];
    if (!(o === void 0 || typeof o == "object" && V.has(o)) && (typeof o != "number" || !Number.isInteger(o) || o < 1 || o > 4096))
      throw new TypeError(e + "." + r + " must be an integer from 1 to 4096. Omit it to fit the parent.");
  }
  return b(e, { ...t, children: n ?? t.children });
}
function st(e, t) {
  if (k(t, e === "tab-list" ? ["items", "onSelect", "selected", "heading", "headingActions", "emptyLabel", "onClose", "onReorder"] : ["items", "onSelect"]), !Array.isArray(t.items)) throw new TypeError(e + ".items must be an array");
  if (t.items.length > 512) throw new D("Resource_limit", e + " accepts at most 512 items");
  if (typeof t.onSelect != "function") throw new TypeError(e + ".onSelect must be a function");
  for (const u of ["onClose", "onReorder"])
    if (t[u] !== void 0 && typeof t[u] != "function")
      throw new TypeError(e + "." + u + " must be a function");
  for (const u of ["selected", "heading", "emptyLabel"])
    if (t[u] !== void 0 && typeof t[u] != "string")
      throw new TypeError(e + "." + u + " must be a string");
  if (t.headingActions !== void 0) {
    if (!t.heading || !Array.isArray(t.headingActions) || t.headingActions.length > 3)
      throw new TypeError("tab-list.headingActions requires a heading and at most three actions");
    for (const u of t.headingActions) {
      if (!u || typeof u.label != "string" || !u.label || typeof u.icon != "string" || !/^[a-z0-9-]{1,64}$/.test(u.icon) || typeof u.onPress != "function")
        throw new TypeError("A heading action requires a label, icon and onPress");
      k(u, ["label", "icon", "onPress"]);
    }
  }
  const r = /* @__PURE__ */ new Set(), o = t.items.map((u, f) => {
    const d = e + ".items[" + f + "]";
    if (!u || typeof u.id != "string" || !u.id || q(u.id) > 256 || r.has(u.id))
      throw new TypeError(d + ".id must be a unique nonempty string of at most 256 bytes");
    const { id: m, label: I, icon: _ } = u;
    if (typeof I != "string" || !I) throw new TypeError(d + ".label must be a nonempty string");
    if (_ !== void 0 && (typeof _ != "string" || !/^[a-z0-9-]{1,64}$/.test(_)))
      throw new TypeError(d + ".icon must be a lowercase app icon name such as book-2");
    return r.add(m), { id: m, label: I, icon: _ };
  }), { onSelect: a, onClose: s, onReorder: c } = t;
  return b(e, {
    ...t,
    items: o,
    onSelect: ({ id: u }) => a(u),
    onClose: s && (({ id: u }) => s(u)),
    onReorder: c && (({ id: u, targetId: f }) => c(u, f))
  });
}
const y = j({
  /** Use for a flashcard question and answer, or details of a selected result.
   * A single action is emphasized. Multiple actions share a two-column grid. */
  actionCard(e) {
    k(e, ["title", "body", "actions"]);
    const { title: t, body: n, actions: r = [] } = e;
    if (typeof t != "string" || !t) throw new TypeError("actionCard.title must be a nonempty string");
    if (n !== void 0 && typeof n != "string") throw new TypeError("actionCard.body must be a string");
    if (!Array.isArray(r)) throw new TypeError("actionCard.actions must be an array");
    const o = [y.text({ content: t, weight: 600 })];
    if (n && o.push(y.text(n)), r.length) {
      const a = r.map(({ label: s, variant: c, onPress: u }, f) => {
        if (typeof s != "string" || !s || typeof u != "function")
          throw new TypeError("actionCard.actions[" + f + "] requires a label and an onPress function");
        return y.button({ label: s, onPress: u, variant: c ?? (r.length === 1 ? "accent" : "default") });
      });
      o.push(a.length === 1 ? a[0] : y.grid({ columns: 2, gap: 6 }, a));
    }
    return y.column({ gap: 12, padding: 8 }, o);
  },
  shortcutDock(e) {
    return st("shortcut-dock", e);
  },
  /** Use for vertical tabs or selectable search results. Supply emptyLabel for no matches. */
  tabList(e) {
    return st("tab-list", e);
  },
  /** Root for registerSidebar views. Handles spacing and scrolling, including long results. */
  sidebar(e) {
    if (k(e, ["search", "shortcuts", "content"]), !e.content) throw new TypeError("sidebar.content requires a UI node");
    const t = [e.search, e.shortcuts, e.content].filter((n) => n !== void 0);
    return y.scroll(y.column({ paddingHorizontal: 12, paddingVertical: 10, gap: 12 }, t));
  },
  text(e) {
    return typeof e == "string" ? b("text", { content: e }) : (k(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), b("text", e));
  },
  button(e) {
    if (k(e, ["label", "onPress", "onNavigate", "actionKey", "variant", "icon", "children"]), e.onNavigate !== void 0 && typeof e.onNavigate != "function" && i("Invalid_request"), e.actionKey !== void 0 && (typeof e.actionKey != "string" || !e.actionKey || q(e.actionKey) > 256) && i("Invalid_request"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !tt.includes(e.variant))
      throw new D("Invalid_request", "button.variant must be one of " + tt.join(", "));
    return b("button", e);
  },
  searchField(e) {
    if (k(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function") throw new TypeError("searchField.onChange must be a function");
    if (e.onSubmit !== void 0 && typeof e.onSubmit != "function")
      throw new TypeError("searchField.onSubmit must be a function");
    return b("search-field", e);
  },
  input(e) {
    return k(e, ["value", "placeholder", "onChange", "onSubmit", "multiline"]), e.multiline !== void 0 && typeof e.multiline != "boolean" && i("Invalid_request"), typeof e.onChange != "function" && i("Invalid_request"), b("text-input", e);
  },
  checkbox(e) {
    return k(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), b("checkbox", e);
  },
  link(e) {
    return k(e, ["label", "url"]), b("link", e);
  },
  column(e, t) {
    return at("column", e, t);
  },
  row(e, t) {
    return at("row", e, t);
  },
  grid(e, t) {
    if (Array.isArray(e)) return b("grid", { columns: 1, children: e });
    k(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && V.has(n)) && i("Invalid_request"), b("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return k(e, ["diameter", "fill", "stroke", "strokeWidth"]), b("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return k(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), b("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? b("overlay", { children: e }) : (k(e, ["alignment", "children"]), b("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return k(e, ["alignment", "child"]), b("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return k(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), b("hoverable", e);
  },
  /** Keep sibling controls mounted as content changes. An end-anchored viewport
   * follows new output until scrolled away. Change resetToken to return to the anchor. */
  viewport(e, t) {
    k(t, ["anchor", "resetToken"]);
    const { anchor: n, resetToken: r } = t;
    return (n !== "start" && n !== "end" || !Number.isInteger(r) || r < 0 || r > 2147483647) && i("Invalid_request"), b("scroll", { child: e, anchor: n, resetToken: r });
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && V.has(t)) && i("Invalid_request"), b("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return b("divider", {});
  },
  spacer(e) {
    return b("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return b("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? b("canvas", { children: e }) : (k(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), b("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return k(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return k(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return k(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), b("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return k(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), b("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return k(e, ["tex", "display", "color", "fontSize"]), b("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? b("rich-text", { runs: e }) : (k(e, ["runs"]), b("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return k(e, ["key", "group", "child"]), b("drop-target", e);
  },
  dragSource(e) {
    k(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return b("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return k(e, ["uuid", "editable"]), b("block", e);
  }
});
function be(e, t, n) {
  if (!X) return Promise.reject(new D("Unsupported"));
  typeof n != "function" && i("Invalid_request");
  const r = p(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || q(r.label) > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && i("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (o.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && (q(r.text) > 8 && i("Invalid_request"), o.text = r.text), r.flip === !0 && (o.flip = !0), typeof r.binding == "string" && (o.binding = r.binding), l(
    (a) => a.registerChrome(
      p(o),
      (s, c) => pe(s, async () => (await n(c), []))
    )
  );
}
function Yt(e) {
  const t = p(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t.kind, r = Object.keys(t);
  if (n === "page") {
    const o = t.title, a = t.uuid;
    if (typeof o == "string" && o.length > 0 && r.length === 2)
      return { kind: n, title: o };
    if (typeof a == "string" && r.length === 2) return { kind: n, uuid: a };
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
const ge = /* @__PURE__ */ new Map();
function W(e, t) {
  typeof t != "function" && i("Invalid_request");
  const n = ge.get(e);
  if (n)
    return n.handlers.push(t), n.ready;
  const r = [t], o = l(
    (a) => a.subscribeEvent(
      e,
      (s, c) => pe(s, async () => {
        const u = p(c);
        for (const f of r) await f(u);
        return [];
      })
    )
  ).catch((a) => {
    throw ge.delete(e), a;
  });
  return ge.set(e, { ready: o, handlers: r }), o;
}
function Oe(e, t) {
  return ge.get(e)?.ready ?? W(e, t);
}
const le = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function Vt(e) {
  e.length > 24576 && i("Resource_limit");
  let t = "";
  for (let n = 0; n < e.length; n += 3) {
    const r = e[n] << 16 | e[n + 1] << 8 | e[n + 2];
    t += le[r >>> 18] + le[r >>> 12 & 63] + (n + 1 < e.length ? le[r >>> 6 & 63] : "=") + (n + 2 < e.length ? le[r & 63] : "=");
  }
  return t;
}
function Jt(e) {
  (e.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(e)) && i("Invalid_request");
  const t = e.endsWith("==") ? 2 : e.endsWith("=") ? 1 : 0, n = new Uint8Array(e.length / 4 * 3 - t);
  let r = 0, o = 0, a = 0;
  for (let s = 0; s < e.length - t; s++)
    r = r << 6 | le.indexOf(e[s]), o += 6, o >= 8 && (o -= 8, n[a++] = r >>> o);
  return n;
}
const ne = /* @__PURE__ */ new Map();
async function Ee(e, t) {
  await Oe("channel", (o) => {
    typeof o.channelId != "number" && i("Invalid_request");
    const a = ne.get(o.channelId);
    return (o.type === "exit" || o.type === "error") && ne.delete(o.channelId), a?.(o);
  });
  const n = p(await l(e));
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = n.channelId;
  return (typeof r != "number" || !Number.isSafeInteger(r) || r === 0 || ne.has(r)) && i("Invalid_request"), ne.set(r, t), {
    async write(o) {
      ne.has(r) || i("Cancelled");
      const a = typeof o != "string";
      a && !(o instanceof Uint8Array) && i("Invalid_request");
      const s = a ? Vt(o) : o;
      q(s) > 32768 && i("Resource_limit"), await l((c) => c.channelWrite(r, a, s));
    },
    async close() {
      ne.delete(r) && await l((o) => o.channelClose(r));
    }
  };
}
function Be(e, t) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(e) || !Array.isArray(t) || t.length > 64 || t.some((n) => typeof n != "string" || n.includes("\0"))) && i("Invalid_request"), [...t];
}
const Zt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Gt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function ct(e) {
  const t = p(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  for (const c of Object.keys(n))
    ["url", "method", "headers", "body"].includes(c) || i("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && i("Invalid_request"), q(n.url) > 2048 && i("Resource_limit");
  const o = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Zt.includes(o) || i("Invalid_request");
  const a = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && i("Invalid_request");
    const c = Object.entries(n.headers);
    c.length > 32 && i("Resource_limit");
    const u = /* @__PURE__ */ new Set();
    for (const [f, d] of c) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(f) || q(f) > 64 || typeof d != "string" || /[\u0000-\u001f\u007f]/.test(d)) && i("Invalid_request"), q(d) > 2048 && i("Resource_limit");
      const m = f.toLowerCase();
      (Gt.has(m) || u.has(m)) && i("Invalid_request"), u.add(m), a[f] = d;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && i("Invalid_request"), q(n.body) > 24 * 1024 && i("Resource_limit"));
  const s = { url: n.url, method: o, headers: a };
  return typeof n.body == "string" && (s.body = n.body), p(s);
}
function Qt(e) {
  const t = p(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && i("Invalid_request"), j({
    status: n.status,
    headers: ht(n.headers),
    body: n.body
  });
}
const he = /* @__PURE__ */ new Map();
function Xt(e) {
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
async function en(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = he.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: ht(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (he.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (he.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function It(e, t) {
  const n = p(e), r = t === "popup" ? ["key", "title", "width", "height", "chrome"] : t === "pane" ? ["key", "title", "agentOpen"] : ["key", "title"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((a) => !r.includes(a)) || typeof n.key != "string" || typeof n.title != "string" || n.agentOpen !== void 0 && typeof n.agentOpen != "boolean" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (q(n.key) > 64 || q(n.title) > 128) && i("Resource_limit");
  const o = { key: n.key, title: n.title, kind: t };
  return typeof n.agentOpen == "boolean" && Object.assign(o, { agentOpen: n.agentOpen }), typeof n.width == "number" && (o.width = n.width), typeof n.height == "number" && (o.height = n.height), typeof n.chrome == "string" && (o.chrome = n.chrome), o;
}
async function se(e, t, n) {
  typeof t != "function" && i("Invalid_request");
  const r = It(e, n), o = r.key, a = K?.workspace?.operations.includes("UI.surfaceActions") ?? !1, s = a ? await He(async (c) => {
    (!c || typeof c != "object" || Array.isArray(c) || c.key !== o || typeof c.action != "number") && i("Invalid_request"), await M.get(o)?.pane?.actions.get(c.action)?.(c.args);
  }) : void 0;
  try {
    const c = s === void 0 ? r : { ...r, actionSlot: s };
    await l((u) => u.registerSurface(c));
  } catch (c) {
    throw s !== void 0 && Se([Promise.resolve(s)]), c;
  }
  await Te(o, t, !0, a);
}
async function tn(e, t) {
  const n = It(e, "pane");
  typeof t != "function" && i("Invalid_request");
  const r = K?.workspace?.operations.includes("UI.paneFactory.v2") ?? !1, o = K?.workspace?.operations.includes("UI.paneFactory.v3") ?? !1, a = /* @__PURE__ */ new Map(), s = async (u) => {
    for (const f of u)
      try {
        await f();
      } catch (d) {
        B("error", [d]);
      }
    u.clear();
  }, c = await He(async (u) => {
    (!u || typeof u != "object" || Array.isArray(u) || typeof u.key != "string" || !/^:[0-9]+$/.test(u.key)) && i("Invalid_request");
    const f = u.key, d = a.get(f);
    if (r && typeof u.action == "number") {
      d && M.has(f) && (o && u.action === 0 ? d.update(!0, u.args) : await M.get(f)?.pane?.actions.get(u.action)?.(u.args));
      return;
    }
    typeof u.opened != "boolean" && i("Invalid_request");
    const m = () => {
      M.delete(f), ee.delete(f), r || mt(f, /* @__PURE__ */ new Map());
    };
    if (!u.opened) {
      m(), a.delete(f), d && await s(d.handlers);
      return;
    }
    if (typeof u.visible == "boolean") {
      if (!d) return;
      if (!u.visible) {
        m(), d.update(!1);
        return;
      }
    } else d && M.has(f) && i("Invalid_request");
    const _ = d?.handlers ?? /* @__PURE__ */ new Set();
    try {
      let S = d;
      if (S)
        S.update(!0);
      else {
        const $ = /* @__PURE__ */ new Set();
        let A = { visible: !0, focused: !1, size: null };
        const F = t({
          id: f,
          paneId: typeof u.paneId == "string" ? u.paneId : void 0,
          onClose: (T) => {
            _.add(T);
          },
          onViewChange(T) {
            return o || i("Unsupported"), T(A), $.add(T), () => {
              $.delete(T);
            };
          }
        });
        typeof F != "function" && i("Invalid_request"), S = { build: F, handlers: _, update(T, O) {
          if (O && typeof O == "object" && !Array.isArray(O) && typeof O.focused == "boolean" && typeof O.width == "number" && typeof O.height == "number")
            A = { visible: T, focused: O.focused, size: { width: O.width, height: O.height } };
          else {
            if (T === A.visible) return;
            A = { visible: T, focused: !1, size: null };
          }
          for (const H of $)
            try {
              H(A);
            } catch (J) {
              B("error", [J]);
            }
        } };
      }
      await Te(f, S.build, !0, r), a.set(f, S);
    } catch (S) {
      throw d || await s(_), S;
    }
  });
  try {
    const u = { ...n, instanceSlot: c, ...r ? { instanceVersion: o ? 3 : 2 } : {} };
    await l((f) => f.registerSurface(u));
  } catch (u) {
    throw Se([Promise.resolve(c)]), u;
  }
}
function P(e, ...t) {
  const n = p([e, ...t]);
  return l((r) => r.graphSchema(n));
}
const we = /* @__PURE__ */ new Set();
function ut(e) {
  typeof e != "function" && i("Invalid_request"), (!K?.grantedCapabilities.includes("graph_read") || !K.grantedCapabilities.includes("db_query")) && i("Permission_denied"), ge.has("db") || W("db", async (n) => {
    for (const r of [...we])
      we.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return we.add(t), () => {
    we.delete(t);
  };
}
let nn = 0;
const ve = /* @__PURE__ */ new Set();
async function rn(e, t) {
  const { query: n, limit: r = 64 } = e, o = p(e.inputs ?? []);
  (!n || typeof n != "string" || !Array.isArray(o) || !Number.isInteger(r) || r < 1 || r > 128 || typeof t != "function") && i("Invalid_request"), await Oe("query", async (d) => {
    for (const m of [...ve])
      if (ve.has(m))
        try {
          await m(d.reset === !0);
        } catch (I) {
          B("error", [I]);
        }
  });
  const a = ++nn;
  let s = 0, c = !1;
  const u = async (d) => {
    const m = await l((_) => _.queryWindow([a, d ? 0 : s, r, n, o]));
    if (c || m === null) return;
    const I = m;
    await t(I), s = I.revision;
  }, f = async () => {
    c || (c = !0, ve.delete(u), await l((d) => d.queryWindow([a])));
  };
  try {
    return await u(!0), ve.add(u), f;
  } catch (d) {
    throw await f(), d;
  }
}
async function L(e, t, n = "") {
  (typeof t != "string" || !t || typeof n != "string") && i("Invalid_request"), await l((r) => r.workspace(e, t, n));
}
async function $e() {
  return await l((t) => t.workspace("snapshot", "", ""));
}
const me = /* @__PURE__ */ new Set();
async function on(e) {
  typeof e != "function" && i("Invalid_request"), await Oe("workspace", async () => {
    if (!me.size) return;
    const r = await $e();
    for (const o of me)
      try {
        await o(r);
      } catch (a) {
        B("error", [a]);
      }
  });
  let t;
  const n = async (r) => {
    const o = JSON.stringify(r);
    o !== t && (await e(r), t = o);
  };
  return await n(await $e()), me.add(n), () => {
    me.delete(n);
  };
}
const w = j({
  ready: Et,
  provideModel: bt,
  get baseInfo() {
    return K || i("Invalid_request"), K;
  },
  Workspace: j({
    snapshot: $e,
    /** Delivers an initial snapshot. Dispose when the owning view closes. */
    onChanged: on,
    activateTab: (e) => L("activateTab", e),
    closeTab: (e) => L("closeTab", e),
    moveTab: (e, t) => L("moveTab", e, t),
    newTab: (e) => L("newTab", e),
    focusPane: (e) => L("focusPane", e),
    closePane: (e) => L("closePane", e),
    openPane: (e) => L("openPane", z(e)),
    split: (e) => L("split", e),
    addSidebarWidget(e, t) {
      return N(se({ key: e, title: e }, t, "sidebar-widget"));
    },
    /** Supply ordered built-in sections or replace the entire sidebar content
     * with a reactive view. The host keeps the window controls and resize handle. */
    registerSidebar(e, t) {
      return typeof t == "function" ? N(se({ key: e, title: e }, t, "sidebar")) : l((n) => n.registerWorkspaceProvider("sidebar", z(e), () => t));
    },
    /** Add a short label to each visible tab. The host handles focus, drag and close. */
    registerTabBadge(e, t) {
      return typeof t != "function" && i("Invalid_request"), l((n) => n.registerWorkspaceProvider(
        "workspace.tab",
        z(e),
        ({ input: r }) => ({ badge: t(r) })
      ));
    },
    registerLayout(e, t) {
      return (!t || typeof t.tabs != "function" || typeof t.arrange != "function" || typeof t.canvas != "function") && i("Invalid_request"), l((n) => n.registerWorkspaceProvider("layout", z(e), (r) => {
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
  Flashcards: j({
    addReviewWidget(e, t) {
      return N(se({ key: e, title: e }, t, "review-widget"));
    },
    /** Reorder the native controls without access to the card or its schedule. */
    registerAnswerFooter(e, t) {
      return typeof t != "function" && i("Invalid_request"), l((n) => n.registerWorkspaceProvider(
        "flashcards.answer.footer",
        z(e),
        ({ input: r }) => t(r)
      ));
    }
  }),
  Editor: j({
    getAllTags: () => P("getAllTags"),
    getAllProperties: () => P("getAllProperties"),
    getTagsByName: (e) => P("getTagsByName", e),
    getTag: (e) => P("getTag", g(e)),
    getTagObjects: (e) => P("getTagObjects", g(e)),
    getProperty: (e) => P("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return P("createTag", e, r);
      const o = p(n);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const a of o)
        (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), ue(a.name);
      return P("createTagWithProperties", e, r, o);
    },
    upsertProperty(e, t = {}, n = {}) {
      return P("upsertProperty", e, t, n);
    },
    removeProperty: (e) => P("removeProperty", e),
    addBlockTag(e, t) {
      return P("addBlockTag", g(e), g(t));
    },
    removeBlockTag(e, t) {
      return P("removeBlockTag", g(e), g(t));
    },
    addTagProperty(e, t) {
      return P("addTagProperty", g(e), g(t));
    },
    removeTagProperty(e, t) {
      return P("removeTagProperty", g(e), g(t));
    },
    addTagExtends(e, t) {
      return P("addTagExtends", g(e), g(t));
    },
    removeTagExtends(e, t) {
      return P("removeTagExtends", g(e), g(t));
    },
    setPropertyNodeTags(e, t) {
      return P("setPropertyNodeTags", g(e), t);
    },
    addPropertyValueChoices(e, t) {
      return P("addPropertyValueChoices", g(e), t.map(g));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return W("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = g(e), o = Ot(t), a = Tt(n);
      return l((s) => s.insertBatchBlock(r, o, a));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = g(e), o = Y(t), a = rt(n);
      return l(
        (s) => s.insertPageBlock(r, o, "prepend", a)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = g(e), o = Y(t), a = rt(n);
      return l(
        (s) => s.insertPageBlock(r, o, "append", a)
      );
    },
    patchBlockProperties(e, t) {
      const n = g(e), r = fe(t, !0);
      return l((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = g(e), r = fe(t);
      return l((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = g(e), o = Y(t), a = p(n);
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request");
      const { properties: s = {}, ...c } = a, u = fe(s), f = xe(c);
      return l(
        (d) => d.createBlockWithProperties(r, o, f, u)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = g(e), r = St(t);
      return l((o) => o.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = g(e);
      return l((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = g(e);
      return l((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = g(e);
      return l((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = g(e);
      return l((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = g(e), o = g(t), a = p(n);
      return (!a || typeof a != "object" || Array.isArray(a) || Object.entries(a).some(
        ([s, c]) => !["before", "children"].includes(s) || typeof c != "boolean"
      ) || a.before && a.children) && i("Invalid_request"), l((s) => s.moveBlock(r, o, a));
    },
    createPage(e, t, n = {}) {
      const r = Y(e), o = p(n);
      if (r.trim() || i("Invalid_request"), t !== void 0) {
        const a = p(t);
        (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [a, s] of Object.entries(o))
        a === "customUUID" ? (typeof s != "string" && i("Invalid_request"), xe({ customUUID: s })) : a === "redirect" ? s !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(a) ? i("Unsupported") : i("Invalid_request");
      return l((a) => a.createPage(r, o));
    },
    renamePage(e, t) {
      const n = g(e), r = Y(t);
      return r.trim() || i("Invalid_request"), l((o) => o.renamePage(n, r));
    },
    deletePage(e) {
      const t = g(e);
      return l((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = g(e);
      return l((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = g(e);
      return l((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await l((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await l((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => l((e) => e.getCurrentBlock()),
    getCurrentPage: () => l((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = nt(t), r = g(e);
      return l(
        (o) => n ? o.getBlockTree(r) : o.getBlock(r)
      );
    },
    getPage(e, t) {
      nt(t) && i("Unsupported");
      const n = g(e);
      return l((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = g(e);
      return l((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = g(e), o = Y(t), a = xe(n);
      return l((s) => s.insertBlock(r, o, a));
    },
    updateBlock(e, t, n = {}) {
      const r = g(e), o = Y(t), a = p(n);
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request");
      for (const c of Object.keys(a))
        c === "schema" && i("Unsupported"), c !== "properties" && i("Invalid_request");
      const s = "properties" in a ? a.properties : {};
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length > 32 && i("Resource_limit");
      for (const [c, u] of Object.entries(s))
        ue(c), u !== null && !["string", "number", "boolean"].includes(typeof u) && i("Unsupported");
      return l(
        (c) => c.updateBlock(
          r,
          o,
          s
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const o = g(e), a = ue(t), s = p(n);
      if (s === null && i("Invalid_request"), Array.isArray(s) || r?.reset || r?.entityId) {
        const c = p(r ?? {});
        for (const [u, f] of Object.entries(c))
          (!["reset", "entityId"].includes(u) || typeof f != "boolean") && i("Invalid_request");
        return P(
          "assignProperty",
          o,
          a,
          Array.isArray(s) ? s : [s],
          c.reset ?? !1,
          c.entityId ?? !1
        );
      }
      return typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported"), Dt(r, ["reset", "entityId"], !0), l((c) => c.upsertBlockProperty(o, a, s));
    },
    removeBlockProperty(e, t) {
      const n = g(e), r = ue(t);
      return l((o) => o.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return l((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return be("block-context-menu", e, t);
    }
  }),
  DB: j({
    watchQuery: rn,
    onChanged: ut,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), ut(({ blocks: n, txData: r, txMeta: o }) => {
        const a = n.find((s) => s.uuid === e);
        if (a) return t(a, r, o);
      });
    },
    q: ot,
    datascriptQuery: ot,
    querySimple: Nt
  }),
  state: Ft,
  ui: y,
  useSettingsSchema(e) {
    if (!X) return Promise.reject(new D("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((n) => {
      const r = p(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && i("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && i("Invalid_request"), r;
    });
    return l((n) => n.useSettingsSchema(t));
  },
  Settings: j({
    async all() {
      const e = await l((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await l((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const n = p(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && i("Unsupported"), l((r) => r.updateSetting(e, n));
    }
  }),
  Terminal: j({
    async open(e, t) {
      const n = Be(e, t);
      await l((r) => r.terminalOpen(e, n));
    }
  }),
  Process: j({
    async exec(e, t) {
      const n = Be(e, t), r = p(await l((o) => o.processExec(e, n)));
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.stdout != "string" || typeof r.stderr != "string" || typeof r.code != "number" || !Number.isInteger(r.code)) && i("Invalid_request"), { stdout: r.stdout, stderr: r.stderr, code: r.code };
    },
    async spawn(e, t, n = {}) {
      const r = Be(e, t), { onStdout: o, onStderr: a, onExit: s, onError: c } = n, u = await Ee((f) => f.processSpawn(e, r), (f) => {
        if (f.type === "stdout" && typeof f.data == "string") return o?.(f.data);
        if (f.type === "stderr" && typeof f.data == "string") return a?.(f.data);
        if (f.type === "exit" && typeof f.code == "number") return s?.(f.code);
        if (f.type === "error") return c?.(new D("Runtime_failure"));
      });
      return j({ write: (f) => u.write(f), close: u.close });
    }
  }),
  Network: j({
    async connectWebSocket(e, t) {
      (typeof e != "string" || typeof t?.onMessage != "function") && i("Invalid_request");
      const { onOpen: n, onMessage: r, onClose: o, onError: a } = t, s = await Ee((c) => c.socketConnect(e), (c) => {
        if (c.type === "open") return n?.();
        if (c.type === "text" && typeof c.data == "string") return r(c.data);
        if (c.type === "binary" && typeof c.data == "string") return r(Jt(c.data));
        if (c.type === "exit") return o?.();
        if (c.type === "error") return a?.(new D("Runtime_failure"));
      });
      return j({ send: s.write, close: s.close });
    },
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = ct(e);
      return Qt(await l((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = ct(e), r = Xt(t);
      await Oe("network", en);
      const o = p(await l((s) => s.networkFetchStream(n)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const a = o.streamId;
      return he.set(a, r), j({
        streamId: a,
        async cancel() {
          he.delete(a), await l((s) => s.networkCancelStream(a));
        }
      });
    }
  }),
  UI: j({
    /** Register before publishing a column with this key. Requires editor-command. */
    registerLayout(e, t) {
      return (!t || typeof t.widths != "function" || typeof t.layout != "function") && i("Invalid_request"), l((n) => n.registerWorkspaceProvider("ui.layout", z(e), (r) => r.method === "widths" ? t.widths(r.input) : t.layout(r.input)));
    },
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await l((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && i("Invalid_request");
      const o = await l((s) => s.showToast(e, r)), a = p(o);
      return typeof a.key == "string" ? a.key : "";
    },
    async setTree(e, t) {
      const n = z(e), r = M.get(n);
      await Te(n, () => t, !1, !!r?.pane);
    },
    /* a popup surface floats anchored below the toolbar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    popup(e, t) {
      return N(se(e, t, "popup"));
    },
    /** Add a searchable, restorable destination to the workspace. All
     * openings of this surface share its reactive state. */
    pane(e, t) {
      return N(se(e, t, "pane"));
    },
    /** Create state once per opening. Switching tabs does not close the pane. */
    paneFactory(e, t) {
      return N(tn(e, t));
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await l((n) => n.setSurfaceVisible(e, t));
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
      await l((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = z(e);
      (typeof t != "string" || t.length === 0 || q(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = z(e);
      (typeof t != "string" || t.length === 0 || q(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return W("key", e);
    }
  }),
  App: j({
    async onInterval(e, t) {
      return (!Number.isInteger(e) || e < 500 || e > 6e4 || typeof t != "function") && i("Invalid_request"), (await Ee((r) => r.channelTimer(e), (r) => {
        if (r.type === "tick") return t();
      })).close;
    },
    navigate(e) {
      return l((t) => t.navigate(Yt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return l((e) => e.navigateBack());
    },
    navigateForward() {
      return l((e) => e.navigateForward());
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
      return be("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return be("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return be("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return W("settings", e);
    },
    onThemeModeChanged(e) {
      return W("theme", e);
    },
    onGraphChanged(e) {
      return W("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return W("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = p(await l((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: j({
    registerEditorCommand(e, t) {
      if (!X) return Promise.reject(new D("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const n = p(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((o) => {
        const a = o.codePointAt(0);
        return a < 32 || a >= 127 && a <= 159;
      })) && i("Invalid_request"), (q(n.key) > 64 || q(n.label) > 128) && i("Resource_limit");
      const r = { key: n.key, label: n.label };
      return l(
        (o) => o.registerEditorCommand(
          r,
          (a) => pe(a, async () => {
            const s = await t();
            return p(s), s;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: w });
Object.defineProperty(globalThis, "console", {
  value: j({
    log: (...e) => B("info", e),
    info: (...e) => B("info", e),
    warn: (...e) => B("warn", e),
    error: (...e) => B("error", e),
    debug: (...e) => B("debug", e)
  })
});
async function _t() {
  for (; ; ) {
    for (; ie.size; ) await Promise.allSettled([...ie]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), ie.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function pe(e, t) {
  oe && i("Invalid_request"), oe = e;
  try {
    const n = await t();
    return Le(), await _t(), n;
  } finally {
    try {
      for (; de.length; ) {
        const n = de.shift();
        await l((r) => r.log(n.level, n.text));
      }
      if (re) {
        const n = re;
        re = 0, await l(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      de.length = 0, Ne = 0, re = 0, oe = null;
    }
  }
}
async function wn(e) {
  if (X && i("Invalid_request"), Ae) return [];
  X = !0;
  try {
    return await pe(e, async () => {
      K = Ct(await l((n) => n.getPluginInfo())), Ae = !0;
      const t = [];
      for (const n of ze.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(K);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), ye.size && await pt(), await _t(), [];
    });
  } catch (t) {
    for (const n of ze.splice(0))
      n.reject(t);
    throw t;
  } finally {
    X = !1;
  }
}
const an = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], Me = [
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
], sn = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];
function lt(e) {
  return e < 10 ? `0${e}` : `${e}`;
}
function je(e, t, n) {
  return e * 1e4 + t * 100 + n;
}
function Ye(e, t, n) {
  return `${e}-${lt(t)}-${lt(n)}`;
}
function cn(e) {
  if (!Number.isInteger(e) || e < 19000101 || e > 29991231) return null;
  const t = Math.floor(e / 1e4), n = Math.floor(e % 1e4 / 100), r = e % 100;
  return n < 1 || n > 12 || r < 1 || r > 31 ? null : { year: t, month: n, day: r };
}
function ft(e = /* @__PURE__ */ new Date()) {
  return je(e.getFullYear(), e.getMonth() + 1, e.getDate());
}
function un(e, t, n) {
  const r = e * 12 + (t - 1) + n, o = Math.floor(r / 12), a = (r % 12 + 12) % 12 + 1;
  return { year: o, month: a };
}
function ln(e, t) {
  const n = new Date(e.getFullYear(), e.getMonth(), e.getDate() + t), r = n.getFullYear(), o = n.getMonth() + 1, a = n.getDate();
  return { year: r, month: o, day: a, isoDate: Ye(r, o, a) };
}
function fn(e) {
  const t = new Date(e.getFullYear(), 0, 1);
  return Math.floor((e.getTime() - t.getTime()) / 864e5 / 7) + 1;
}
function dn(e) {
  const t = new Date(Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())), n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  const r = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - r.getTime()) / 864e5 + 1) / 7);
}
function yn(e) {
  const t = parseInt(String(e ?? "1"), 10);
  return Number.isFinite(t) ? ((t - 1) % 7 + 7) % 7 : 0;
}
function gn(e, t, n, r) {
  const o = [];
  for (let I = 0; I < 7; I += 1)
    o.push(an[(n + I) % 7]);
  const a = new Date(e, t - 1, 1), s = new Date(e, t, 0).getDate(), c = (a.getDay() - n + 7) % 7, u = Math.ceil((c + s) / 7) * 7, f = [];
  let d = Number.POSITIVE_INFINITY, m = 0;
  for (let I = 0; I < u; I += 7) {
    const _ = [];
    for (let A = 0; A < 7; A += 1) {
      const F = I + A - c, T = new Date(e, t - 1, 1 + F), O = T.getFullYear(), H = T.getMonth() + 1, J = T.getDate(), R = je(O, H, J);
      R < d && (d = R), R > m && (m = R), _.push({
        year: O,
        month: H,
        day: J,
        dayKey: R,
        isoDate: Ye(O, H, J),
        inMonth: O === e && H === t
      });
    }
    const S = _.find((A) => A.inMonth) ?? _[0], $ = new Date(S.year, S.month - 1, S.day);
    f.push({
      weekNumber: r ? dn($) : fn($),
      cells: _
    });
  }
  return { weekdays: o, rows: f, minDayKey: d, maxDayKey: m };
}
function hn(e, t, n) {
  const r = je(t, n, 1), o = je(t, n, 31);
  let a = 0;
  for (const [s, c] of Object.entries(e)) {
    if (!c) continue;
    const u = Number(s);
    u >= r && u <= o && (a += 1);
  }
  return a;
}
function pn(e) {
  const t = {};
  if (Array.isArray(e))
    for (const n of e) {
      const r = Array.isArray(n) ? n[0] : n;
      typeof r == "number" && Number.isFinite(r) && (t[String(r)] = !0);
    }
  return t;
}
async function At(e, t) {
  const n = `[:find ?d :where [?p :block/journal-day ?d] [(>= ?d ${e})] [(<= ?d ${t})]]`, r = await w.DB.q(n);
  return pn(r);
}
async function bn(e) {
  const t = e * 1e4 + 101, n = e * 1e4 + 1231, r = await At(t, n), o = {};
  for (const a of Object.keys(r)) {
    const s = Number(a), c = Math.floor(s % 1e4 / 100);
    c >= 1 && c <= 12 && (o[c] = (o[c] ?? 0) + 1);
  }
  return o;
}
async function Re() {
  try {
    const e = await w.Editor.getCurrentPage();
    if (e && typeof e.journalDay == "number" && Number.isFinite(e.journalDay))
      return e.journalDay;
  } catch {
  }
  return null;
}
const Ue = "#ed7722", ce = 36, dt = 34, yt = 20, gt = 2, ke = 2;
w.ready(async () => {
  await w.useSettingsSchema([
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
      title: "Week numbers",
      description: "Show week numbers in calendar",
      default: !1
    },
    {
      key: "showIsoWeeknumbers",
      type: "boolean",
      title: "ISO week numbers",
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
      title: "Keep calendar open",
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
  const e = /* @__PURE__ */ new Date(), t = w.state(e.getFullYear()), n = w.state(e.getMonth() + 1), r = w.state("calendar"), o = w.state(e.getFullYear()), a = w.state({}), s = w.state({}), c = w.state(null), u = w.state(!1), f = w.state({}), d = w.state(!1);
  let m = 0, I = 0;
  async function _() {
    f.value = await w.Settings.all();
  }
  function S() {
    const h = yn(f.value.firstDayOfWeek), v = f.value.showIsoWeeknumbers === !0;
    return gn(t.value, n.value, h, v);
  }
  async function $() {
    c.value = await Re();
  }
  async function A() {
    const h = ++m;
    u.value = !0, d.value = !1;
    const v = S();
    try {
      const [C, x] = await Promise.all([
        At(v.minDayKey, v.maxDayKey),
        Re()
      ]);
      h === m && (s.value = C, c.value = x);
    } catch {
      h === m && (d.value = !0);
    } finally {
      h === m && (u.value = !1);
    }
  }
  async function F(h) {
    const v = ++I;
    try {
      const C = await bn(h);
      v === I && (a.value = C);
    } catch {
      v === I && (a.value = {});
    }
  }
  function T(h) {
    const v = un(t.value, n.value, h);
    t.value = v.year, n.value = v.month, A();
  }
  function O() {
    o.value = t.value, r.value = "month-year", F(o.value);
  }
  function H(h, v) {
    t.value = h, n.value = v, r.value = "calendar", A();
  }
  function J(h) {
    h.inMonth || (t.value = h.year, n.value = h.month, A()), c.value = h.dayKey, w.App.navigate({
      kind: "journal",
      date: h.isoDate
    }), f.value.keepOpenOnSelect !== !0 && w.UI.setPopupVisible("main", !1);
  }
  function R(h) {
    const v = /* @__PURE__ */ new Date();
    t.value = v.getFullYear(), n.value = v.getMonth() + 1, r.value = "calendar", c.value = ft(v), A(), w.App.navigate({
      kind: "journal",
      date: Ye(v.getFullYear(), v.getMonth() + 1, v.getDate())
    }), h && f.value.keepOpenOnSelect !== !0 && w.UI.setPopupVisible("main", !1);
  }
  function qt(h, v, C) {
    const x = s.value[String(h.dayKey)] === !0, E = h.dayKey === v, Z = !E && C !== null && h.dayKey === C, te = E ? {
      width: 24,
      height: 24,
      cornerRadius: 12,
      main: "center",
      cross: "center",
      background: "primary"
    } : Z ? {
      width: 24,
      height: 24,
      cornerRadius: 12,
      main: "center",
      cross: "center",
      borderColor: "primary",
      borderWidth: 1
    } : {
      width: 24,
      height: 24,
      main: "center",
      cross: "center"
    }, U = E ? "primary-foreground" : h.inMonth ? void 0 : "muted-foreground";
    return y.row({ width: ce, height: dt, main: "center", cross: "center" }, [
      y.button({
        label: h.isoDate,
        variant: "ghost",
        actionKey: `day:${h.dayKey}`,
        onPress: () => J(h),
        children: [
          y.column({ cross: "center", gap: 1, width: 28, height: 32 }, [
            y.row(te, [
              y.text({
                content: String(h.day),
                size: 13,
                lineHeight: 24,
                color: U,
                weight: E || Z ? 600 : 500,
                align: "center"
              })
            ]),
            y.row({ width: 28, height: 4, main: "center", cross: "center" }, [
              ...x && h.inMonth ? [y.row({ width: 4, height: 4, cornerRadius: 2, background: Ue }, [])] : []
            ]),
            y.spacer(3)
          ])
        ]
      })
    ]);
  }
  function Pt(h) {
    const v = /* @__PURE__ */ new Date(), C = v.getFullYear(), x = v.getMonth() + 1, E = h - ke * 2, Z = Math.floor((E - 12) / 3), te = a.value, U = sn.map((Ce, G) => {
      const Q = G + 1, ae = o.value === t.value && Q === n.value, Ge = o.value === C && Q === x, Qe = te[Q] ?? 0, Xe = Qe > 0 ? `${Qe}` : "";
      return y.row({ width: Z, height: 40, main: "center", cross: "center" }, [
        y.button({
          label: `${Me[G]} ${o.value}`,
          variant: ae ? "primary" : Ge ? "outline" : "ghost",
          actionKey: `pick:${o.value}-${Q}`,
          onPress: () => H(o.value, Q),
          children: [
            y.column({ cross: "center", gap: 1, width: Z - 10, height: 32 }, [
              y.text({
                content: Ce,
                size: 13,
                lineHeight: 18,
                weight: ae || Ge ? 600 : 500,
                color: ae ? "primary-foreground" : void 0,
                align: "center"
              }),
              y.row({ height: 12, gap: 4, main: "center", cross: "center" }, [
                ...Xe ? [
                  y.row({
                    width: 4,
                    height: 4,
                    cornerRadius: 2,
                    background: ae ? "primary-foreground" : Ue
                  }, []),
                  y.text({
                    content: Xe,
                    size: 10,
                    lineHeight: 12,
                    color: ae ? "primary-foreground" : "muted-foreground",
                    align: "center"
                  })
                ] : []
              ])
            ])
          ]
        })
      ]);
    });
    return y.column({ gap: 6, padding: ke, width: h }, [
      y.row({ cross: "center", main: "space-between", height: 28 }, [
        y.button({
          label: "previous year",
          icon: "chevron-left",
          variant: "ghost",
          actionKey: "picker:prev-year",
          onPress: () => {
            o.value -= 1, F(o.value);
          }
        }),
        y.button({
          label: String(o.value),
          variant: "ghost",
          actionKey: "picker:close",
          onPress: () => {
            r.value = "calendar";
          },
          children: [
            y.text({
              content: `${o.value} ▴`,
              size: 14,
              weight: 600,
              align: "center"
            })
          ]
        }),
        y.button({
          label: "next year",
          icon: "chevron-right",
          variant: "ghost",
          actionKey: "picker:next-year",
          onPress: () => {
            o.value += 1, F(o.value);
          }
        })
      ]),
      y.grid({ columns: 3, gap: 6 }, U),
      y.row({ main: "space-between", cross: "center", height: 28 }, [
        y.button({
          label: "Back",
          variant: "ghost",
          actionKey: "picker:back",
          onPress: () => {
            r.value = "calendar";
          }
        }),
        y.button({
          label: "Today",
          variant: "ghost",
          actionKey: "picker:today",
          onPress: () => R(!1)
        })
      ])
    ]);
  }
  await w.UI.popup({ key: "main", title: "Calendar" }, () => {
    const h = f.value.showWeekNumbers === !0 || f.value.showIsoWeeknumbers === !0, v = h ? 8 : 7, C = v * ce + (v - 1) * gt + ke * 2;
    if (r.value === "month-year")
      return Pt(C);
    const x = S(), E = ft(), Z = c.value, te = hn(s.value, t.value, n.value), U = [];
    h && U.push(
      y.row({ width: ce, height: yt, main: "center", cross: "center" }, [
        y.text({ content: "Wk", size: 11, weight: 600, color: "muted-foreground", align: "center" })
      ])
    );
    for (const G of x.weekdays)
      U.push(
        y.row({ width: ce, height: yt, main: "center", cross: "center" }, [
          y.text({ content: G, size: 11, weight: 600, color: "muted-foreground", align: "center" })
        ])
      );
    for (const G of x.rows) {
      h && U.push(
        y.row({ width: ce, height: dt, main: "center", cross: "center" }, [
          y.text({
            content: String(G.weekNumber),
            size: 11,
            color: "muted-foreground",
            align: "center"
          })
        ])
      );
      for (const Q of G.cells)
        U.push(qt(Q, E, Z));
    }
    const Ce = d.value ? y.row({ gap: 8, cross: "center", main: "space-between", height: 28 }, [
      y.text({ content: "Could not load journals.", size: 12 }),
      y.button({ label: "Retry", variant: "outline", actionKey: "cal:retry", onPress: A })
    ]) : y.row({ gap: 8, cross: "center", main: "space-between", height: 28 }, [
      y.row({ gap: 6, cross: "center" }, [
        y.row({ width: 5, height: 5, cornerRadius: 3, background: Ue }, []),
        y.text({
          content: u.value ? "Loading…" : `${te} ${te === 1 ? "journal" : "journals"}`,
          size: 11,
          color: "muted-foreground"
        })
      ]),
      y.button({
        label: "Today",
        variant: "ghost",
        actionKey: "cal:today",
        onPress: () => R(!0)
      })
    ]);
    return y.column({ gap: 6, padding: ke, width: C }, [
      y.row({ cross: "center", main: "space-between", height: 28 }, [
        y.button({
          label: "previous month",
          icon: "chevron-left",
          variant: "ghost",
          actionKey: "cal:prev-month",
          onPress: () => T(-1)
        }),
        y.button({
          label: `${Me[n.value - 1]} ${t.value}`,
          variant: "ghost",
          actionKey: "cal:open-picker",
          onPress: O,
          children: [
            y.text({
              content: `${Me[n.value - 1]} ${t.value} ▾`,
              size: 14,
              weight: 600,
              align: "center"
            })
          ]
        }),
        y.button({
          label: "next month",
          icon: "chevron-right",
          variant: "ghost",
          actionKey: "cal:next-month",
          onPress: () => T(1)
        })
      ]),
      y.grid({ columns: v, gap: gt }, U),
      Ce
    ]);
  }), await _(), await A(), await w.App.onGraphChanged(() => {
    A();
  }), await w.App.onSettingsChanged(() => {
    _();
  });
  try {
    w.DB.onChanged(() => {
      $();
    });
  } catch {
  }
  await w.App.registerToolbarItem(
    { key: "open-calendar", label: "Open calendar", icon: "calendar-event" },
    () => {
      const h = /* @__PURE__ */ new Date();
      t.value = h.getFullYear(), n.value = h.getMonth() + 1, r.value = "calendar", A();
    }
  );
  const De = await w.Settings.all();
  De.showTodayBtn !== !1 && await w.App.registerToolbarItem(
    { key: "goto-today", label: "Today's journal", icon: "edit-circle" },
    () => {
      R(!1);
    }
  );
  async function Ve(h) {
    let v = /* @__PURE__ */ new Date();
    const C = await Re();
    if (C !== null) {
      const E = cn(C);
      E && (v = new Date(E.year, E.month - 1, E.day));
    }
    const x = ln(v, h);
    c.value = x.year * 1e4 + x.month * 100 + x.day, w.App.navigate({ kind: "journal", date: x.isoDate });
  }
  const Je = String(De.hotkeyPrevDay ?? "mod+shift+left"), Ze = String(De.hotkeyNextDay ?? "mod+shift+right");
  Je && await w.App.registerShortcut(
    { key: "prev-journal", label: "Go to previous day journal", binding: Je },
    () => {
      Ve(-1);
    }
  ), Ze && await w.App.registerShortcut(
    { key: "next-journal", label: "Go to next day journal", binding: Ze },
    () => {
      Ve(1);
    }
  ), await w.Commands.registerEditorCommand(
    { key: "calendar-refresh", label: "Calendar: refresh" },
    () => (A(), [])
  );
});
export {
  wn as run
};
