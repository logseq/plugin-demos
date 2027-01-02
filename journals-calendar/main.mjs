const We = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "assets",
  "network",
  "local_services"
], Ne = [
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
class j extends Error {
  constructor(t, n) {
    super(n ? t + ": " + n : t), this.code = t, this.name = "PluginError";
  }
}
const dt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new j(e);
}
function I(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && i("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function g(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function o(a) {
    const c = I(a);
    return n += c, (c > 32768 || n > 65536) && i("Resource_limit"), a;
  }
  function s(a, c) {
    if ((++t > 4096 || c > 16 || (n += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && i("Invalid_request");
    const u = Array.isArray(a), f = Object.getPrototypeOf(a);
    (u ? f !== Array.prototype : f !== Object.prototype && f !== null) && i("Invalid_request"), r.add(a);
    try {
      const d = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(d).some((P) => typeof P != "string") && i("Invalid_request"), u)
        return a.length > 4096 && i("Resource_limit"), Object.keys(d).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (P, q) => {
          const x = d[String(q)];
          return (!x || !("value" in x)) && i("Invalid_request"), s(x.value, c + 1);
        });
      const k = /* @__PURE__ */ Object.create(null);
      for (const P of Object.keys(d)) {
        const q = d[P];
        "value" in q || i("Invalid_request"), q.value !== void 0 && (k[o(P)] = s(q.value, c + 1));
      }
      return k;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function y(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && i("Invalid_request"), e;
  if (typeof e == "string")
    return g(e), e.length || i("Invalid_request"), e;
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && i("Invalid_request"), { uuid: t.uuid };
}
function Fe(e) {
  if (e === void 0) return !1;
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function yt(e) {
  typeof e != "string" && i("Invalid_request"), g(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function A(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && i("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Ge(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Te(e) {
  const t = g(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && i("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function ce(e, t = !1) {
  const n = g(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && i("Resource_limit");
  for (const [o, s] of r)
    se(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(r);
}
function gt(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && i("Invalid_request"), n === "keepUUID" && r && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function pt(e) {
  const t = g(e);
  let n = 0, r = 0;
  const o = (s) => {
    ++n > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const c of Object.keys(s))
      (c === "uuid" || c === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(c) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = ce(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: H(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function He(e) {
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && i("Invalid_request"), ce("properties" in t ? t.properties : {});
}
function se(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function H(e) {
  return typeof e != "string" && i("Invalid_request"), g(e);
}
function ht(e, t, n = !1) {
  if (e === void 0) return;
  const r = g(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  for (const [o, s] of Object.entries(r))
    t.includes(o) || i("Invalid_request"), n && typeof s != "boolean" && i("Invalid_request"), (!n || s !== !1) && i("Unsupported");
}
function bt(e) {
  const t = e.grantedCapabilities;
  Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > We.length || t.some((r) => !We.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request");
  const n = e.workspace;
  return n !== void 0 && (!Number.isSafeInteger(n?.version) || n.version < 1 || !Array.isArray(n.operations) || n.operations.some((r) => typeof r != "string") || n.granted !== t.includes("editor_command")) && i("Invalid_request"), A({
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
let X = null, N = null, ke = !1, V = !1;
const ee = /* @__PURE__ */ new Set(), Ce = [], ue = [];
let De = 0;
function M(e) {
  return ee.add(e), Promise.prototype.then.call(
    e,
    () => ee.delete(e),
    () => ee.delete(e)
  ), e;
}
class wt extends Promise {
  then(t, n) {
    return M(super.then(t, n));
  }
}
function l(e) {
  if (!X) return Promise.reject(new j("Invalid_request"));
  const t = e(X).catch((n) => {
    throw typeof n == "string" && dt.has(n) ? new j(n) : n;
  });
  return M(t);
}
const le = /* @__PURE__ */ new Map();
function Qe() {
  return W("external-model", ({ key: e, payload: t }) => {
    if (typeof e == "string" && (typeof t == "string" || t === null))
      return le.get(e)?.(t);
  });
}
function Xe(e) {
  const t = !le.size;
  for (const [n, r] of Object.entries(e))
    typeof r == "function" && le.set(n, r);
  return t && le.size && ke && !V && Qe(), m;
}
function mt(e, t) {
  if (typeof e == "function") t = e;
  else if (e && typeof e == "object")
    Xe(e);
  else if (e !== void 0)
    return Promise.reject(new j("Unsupported"));
  return t !== void 0 && typeof t != "function" ? Promise.reject(new j("Unsupported")) : ke ? t === void 0 ? Promise.resolve() : Promise.reject(new j("Unsupported")) : new wt(
    (n, r) => Ce.push({ callback: t, resolve: n, reject: r })
  );
}
const vt = 32, kt = 8192, It = 2048;
let Q = 0;
function _t(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(g(e));
  } catch (t) {
    if (t instanceof j) return `<${t.code}>`;
    throw t;
  }
}
function At(e, t) {
  let n = 0, r = "";
  for (const o of e) {
    const s = o.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + a > t) break;
    r += o, n += a;
  }
  return r;
}
function B(e, t) {
  if (ue.length >= vt) {
    Q++;
    return;
  }
  const n = At(
    t.map(_t).join(" "),
    It
  ), r = I(n);
  if (De + r > kt) {
    Q++;
    return;
  }
  De += r, ue.push({ level: e, text: n });
}
function Ke(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const n = g({ query: e, inputs: t });
  return l(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function qt(e) {
  const t = g(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && i("Unsupported");
  return l((n) => n.querySimple(t));
}
const ze = /* @__PURE__ */ new Map(), Ie = /* @__PURE__ */ new Map(), me = /* @__PURE__ */ new Map();
function et(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function Re(e) {
  return l(
    (t) => t.allocateCallback(
      (n, r) => ye(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Pt(e, t, n) {
  const r = et(e);
  n.set(r, t);
  let o = Ie.get(r);
  return o || (o = Re((s) => {
    const a = ze.get(r);
    if (a) return a(s);
  }), Ie.set(r, o)), o;
}
function tt(e) {
  ze.delete(e);
  const t = Ie.get(e);
  return t ? (Ie.delete(e), t) : null;
}
function Ae(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((n) => n.releaseCallbacks(t))).catch(
    (t) => B("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function jt(e, t) {
  const n = me.get(e), r = [];
  for (const o of t.keys())
    if (!n || !n.has(o)) {
      const s = tt(o);
      s && r.push(s);
    }
  Ae(r);
}
function nt(e, t) {
  const n = [];
  for (const r of [...me.get(e) ?? []])
    if (!t.has(r)) {
      const o = tt(r);
      o && n.push(o);
    }
  for (const [r, o] of t) ze.set(r, o);
  t.size === 0 ? me.delete(e) : me.set(e, new Set(t.keys())), Ae(n);
}
let Le = 0;
async function ve(e, t, n, r, o) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && K.has(e))
    return o.add(e), ve(e.value, t, n, r, o);
  if (typeof e == "function") {
    if ("actions" in r) {
      if (r.actions.size >= 1024)
        throw new RangeError("A pane can have at most 1024 actions. Render fewer rows at once.");
      const s = et(n);
      if (r.fields.has(s)) throw new RangeError("Duplicate button actionKey in one surface.");
      const a = E.get(n[0])?.pane?.fields.get(s) ?? ++Le;
      return r.fields.set(s, a), r.actions.set(a, e), { slot: a };
    }
    return { slot: await Pt(n, e, r) };
  }
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return I(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let a = 0; a < e.length; a++)
      s.push(await ve(e[a], t + 1, [...n, String(a)], r, o));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const a = /* @__PURE__ */ Object.create(null);
    for (const c of Object.keys(e)) {
      I(c) > 128 && i("Resource_limit");
      const u = e[c];
      if (u === void 0 || c === "actionKey" && e.type === "button") continue;
      let f = [...n, c];
      if (c === "onPress") {
        const d = e.actionKey;
        f = typeof d == "string" ? [n[0], "button", d] : [n[0], "press", String(++Le)];
      }
      a[c] = await ve(u, t + 1, f, r, o);
    }
    return a;
  }
  i("Invalid_request");
}
const E = /* @__PURE__ */ new Map(), Y = /* @__PURE__ */ new Set();
let Be, _e = 0;
const K = /* @__PURE__ */ new WeakMap();
let Ee = !1;
function $e() {
  !X || Ee || !Y.size || (Ee = !0, M(Promise.resolve().then(St)));
}
async function qe(e, t, n = !1, r = !1) {
  const o = r ? { actions: /* @__PURE__ */ new Map(), fields: /* @__PURE__ */ new Map() } : /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), a = _e;
  try {
    let c;
    Be = s;
    try {
      c = t();
    } finally {
      Be = void 0;
    }
    const u = typeof c?.then == "function", f = await ve(await c, 0, [e], o, s);
    if (await l((d) => d.setUiTree(e, f)), !("actions" in o)) nt(e, o);
    else if (!n) {
      const d = E.get(e);
      d && (d.pane = o);
    }
    if (n) {
      const d = "actions" in o ? o : void 0;
      E.set(e, { build: t, reads: u ? null : s, pane: d }), _e !== a && (u || [...s].some((k) => K.get(k) > a)) && (Y.add(e), $e());
    }
  } catch (c) {
    if (!("actions" in o)) jt(e, o);
    else if (c instanceof j && c.code === "Resource_limit")
      throw new RangeError("Pane tree exceeds the size or depth limit.");
    throw c;
  }
}
async function St() {
  for (; Y.size; ) {
    const e = Y.values().next().value;
    Y.delete(e);
    const t = E.get(e);
    try {
      await qe(e, t.build, !0, !!t.pane);
    } catch (n) {
      t.reads = null, B("error", [n instanceof Error ? n : String(n)]);
    }
  }
  Ee = !1;
}
function Tt(e) {
  let t = e;
  const n = {
    get value() {
      return Be?.add(n), t;
    },
    set value(r) {
      if (!Object.is(r, t)) {
        t = r, K.set(n, ++_e);
        for (const [o, s] of E)
          (!s.reads || s.reads.has(n)) && Y.add(o);
        $e();
      }
    }
  };
  return K.set(n, _e), n;
}
function $(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), I(e) > 64 && i("Resource_limit"), e;
}
function w(e, t) {
  for (const n of Object.keys(e))
    if (!t.includes(n))
      throw new j("Invalid_request", "Unknown UI prop " + n + ". Expected " + t.join(", "));
}
function h(e, t) {
  return Object.freeze({ type: e, ...t });
}
const rt = [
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
], Ot = [...rt, "flexWrap"], xt = [...rt, "layout"];
function Ve(e, t, n) {
  if (Array.isArray(t)) return h(e, { children: t });
  if (w(t, e === "row" ? Ot : xt), t.flexWrap !== void 0 && typeof t.flexWrap != "boolean" && !K.has(t.flexWrap))
    throw new TypeError("row.flexWrap must be a boolean");
  for (const r of ["width", "maxWidth", "height"]) {
    const o = t[r];
    if (!(o === void 0 || typeof o == "object" && K.has(o)) && (typeof o != "number" || !Number.isInteger(o) || o < 1 || o > 4096))
      throw new TypeError(e + "." + r + " must be an integer from 1 to 4096. Omit it to fit the parent.");
  }
  return h(e, { ...t, children: n ?? t.children });
}
function Ye(e, t) {
  if (w(t, e === "tab-list" ? ["items", "onSelect", "selected", "heading", "headingActions", "emptyLabel", "onClose", "onReorder"] : ["items", "onSelect"]), !Array.isArray(t.items)) throw new TypeError(e + ".items must be an array");
  if (t.items.length > 512) throw new j("Resource_limit", e + " accepts at most 512 items");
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
      w(u, ["label", "icon", "onPress"]);
    }
  }
  const r = /* @__PURE__ */ new Set(), o = t.items.map((u, f) => {
    const d = e + ".items[" + f + "]";
    if (!u || typeof u.id != "string" || !u.id || I(u.id) > 256 || r.has(u.id))
      throw new TypeError(d + ".id must be a unique nonempty string of at most 256 bytes");
    const { id: k, label: P, icon: q } = u;
    if (typeof P != "string" || !P) throw new TypeError(d + ".label must be a nonempty string");
    if (q !== void 0 && (typeof q != "string" || !/^[a-z0-9-]{1,64}$/.test(q)))
      throw new TypeError(d + ".icon must be a lowercase app icon name such as book-2");
    return r.add(k), { id: k, label: P, icon: q };
  }), { onSelect: s, onClose: a, onReorder: c } = t;
  return h(e, {
    ...t,
    items: o,
    onSelect: ({ id: u }) => s(u),
    onClose: a && (({ id: u }) => a(u)),
    onReorder: c && (({ id: u, targetId: f }) => c(u, f))
  });
}
const b = A({
  /** Use for a flashcard question and answer, or details of a selected result.
   * A single action is emphasized. Multiple actions share a two-column grid. */
  actionCard(e) {
    w(e, ["title", "body", "actions"]);
    const { title: t, body: n, actions: r = [] } = e;
    if (typeof t != "string" || !t) throw new TypeError("actionCard.title must be a nonempty string");
    if (n !== void 0 && typeof n != "string") throw new TypeError("actionCard.body must be a string");
    if (!Array.isArray(r)) throw new TypeError("actionCard.actions must be an array");
    const o = [b.text({ content: t, weight: 600 })];
    if (n && o.push(b.text(n)), r.length) {
      const s = r.map(({ label: a, variant: c, onPress: u }, f) => {
        if (typeof a != "string" || !a || typeof u != "function")
          throw new TypeError("actionCard.actions[" + f + "] requires a label and an onPress function");
        return b.button({ label: a, onPress: u, variant: c ?? (r.length === 1 ? "accent" : "default") });
      });
      o.push(s.length === 1 ? s[0] : b.grid({ columns: 2, gap: 6 }, s));
    }
    return b.column({ gap: 12, padding: 8 }, o);
  },
  shortcutDock(e) {
    return Ye("shortcut-dock", e);
  },
  /** Use for vertical tabs or selectable search results. Supply emptyLabel for no matches. */
  tabList(e) {
    return Ye("tab-list", e);
  },
  /** Root for registerSidebar views. Handles spacing and scrolling, including long results. */
  sidebar(e) {
    if (w(e, ["search", "shortcuts", "content"]), !e.content) throw new TypeError("sidebar.content requires a UI node");
    const t = [e.search, e.shortcuts, e.content].filter((n) => n !== void 0);
    return b.scroll(b.column({ paddingHorizontal: 12, paddingVertical: 10, gap: 12 }, t));
  },
  text(e) {
    return typeof e == "string" ? h("text", { content: e }) : (w(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), h("text", e));
  },
  button(e) {
    if (w(e, ["label", "onPress", "onNavigate", "actionKey", "variant", "icon", "children"]), e.onNavigate !== void 0 && typeof e.onNavigate != "function" && i("Invalid_request"), e.actionKey !== void 0 && (typeof e.actionKey != "string" || !e.actionKey || I(e.actionKey) > 256) && i("Invalid_request"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !Ne.includes(e.variant))
      throw new j("Invalid_request", "button.variant must be one of " + Ne.join(", "));
    return h("button", e);
  },
  searchField(e) {
    if (w(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function") throw new TypeError("searchField.onChange must be a function");
    if (e.onSubmit !== void 0 && typeof e.onSubmit != "function")
      throw new TypeError("searchField.onSubmit must be a function");
    return h("search-field", e);
  },
  input(e) {
    return w(e, ["value", "placeholder", "onChange", "onSubmit", "multiline"]), e.multiline !== void 0 && typeof e.multiline != "boolean" && i("Invalid_request"), typeof e.onChange != "function" && i("Invalid_request"), h("text-input", e);
  },
  checkbox(e) {
    return w(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), h("checkbox", e);
  },
  link(e) {
    return w(e, ["label", "url"]), h("link", e);
  },
  column(e, t) {
    return Ve("column", e, t);
  },
  row(e, t) {
    return Ve("row", e, t);
  },
  grid(e, t) {
    if (Array.isArray(e)) return h("grid", { columns: 1, children: e });
    w(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && K.has(n)) && i("Invalid_request"), h("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return w(e, ["diameter", "fill", "stroke", "strokeWidth"]), h("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return w(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), h("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? h("overlay", { children: e }) : (w(e, ["alignment", "children"]), h("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return w(e, ["alignment", "child"]), h("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return w(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), h("hoverable", e);
  },
  /** Keep sibling controls mounted as content changes. An end-anchored viewport
   * follows new output until scrolled away. Change resetToken to return to the anchor. */
  viewport(e, t) {
    w(t, ["anchor", "resetToken"]);
    const { anchor: n, resetToken: r } = t;
    return (n !== "start" && n !== "end" || !Number.isInteger(r) || r < 0 || r > 2147483647) && i("Invalid_request"), h("scroll", { child: e, anchor: n, resetToken: r });
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && K.has(t)) && i("Invalid_request"), h("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return h("divider", {});
  },
  spacer(e) {
    return h("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return h("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? h("canvas", { children: e }) : (w(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), h("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return w(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return w(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return w(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), h("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return w(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), h("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return w(e, ["tex", "display", "color", "fontSize"]), h("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? h("rich-text", { runs: e }) : (w(e, ["runs"]), h("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return w(e, ["key", "group", "child"]), h("drop-target", e);
  },
  dragSource(e) {
    w(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && i("Invalid_request");
    return h("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return w(e, ["uuid", "editable"]), h("block", e);
  }
});
function pe(e, t, n) {
  if (!V) return Promise.reject(new j("Unsupported"));
  typeof n != "function" && i("Invalid_request");
  const r = g(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || I(r.label) > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && i("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (o.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && (I(r.text) > 8 && i("Invalid_request"), o.text = r.text), r.flip === !0 && (o.flip = !0), typeof r.binding == "string" && (o.binding = r.binding), l(
    (s) => s.registerChrome(
      g(o),
      (a, c) => ye(a, async () => (await n(c), []))
    )
  );
}
function Ct(e) {
  const t = g(e);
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
const fe = /* @__PURE__ */ new Map();
function W(e, t) {
  typeof t != "function" && i("Invalid_request");
  const n = fe.get(e);
  if (n)
    return n.handlers.push(t), n.ready;
  const r = [t], o = l(
    (s) => s.subscribeEvent(
      e,
      (a, c) => ye(a, async () => {
        const u = g(c);
        for (const f of r) await f(u);
        return [];
      })
    )
  ).catch((s) => {
    throw fe.delete(e), s;
  });
  return fe.set(e, { ready: o, handlers: r }), o;
}
function Pe(e, t) {
  return fe.get(e)?.ready ?? W(e, t);
}
const ae = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function Dt(e) {
  e.length > 24576 && i("Resource_limit");
  let t = "";
  for (let n = 0; n < e.length; n += 3) {
    const r = e[n] << 16 | e[n + 1] << 8 | e[n + 2];
    t += ae[r >>> 18] + ae[r >>> 12 & 63] + (n + 1 < e.length ? ae[r >>> 6 & 63] : "=") + (n + 2 < e.length ? ae[r & 63] : "=");
  }
  return t;
}
function Bt(e) {
  (e.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(e)) && i("Invalid_request");
  const t = e.endsWith("==") ? 2 : e.endsWith("=") ? 1 : 0, n = new Uint8Array(e.length / 4 * 3 - t);
  let r = 0, o = 0, s = 0;
  for (let a = 0; a < e.length - t; a++)
    r = r << 6 | ae.indexOf(e[a]), o += 6, o >= 8 && (o -= 8, n[s++] = r >>> o);
  return n;
}
const G = /* @__PURE__ */ new Map();
async function Oe(e, t) {
  await Pe("channel", (o) => {
    typeof o.channelId != "number" && i("Invalid_request");
    const s = G.get(o.channelId);
    return (o.type === "exit" || o.type === "error") && G.delete(o.channelId), s?.(o);
  });
  const n = g(await l(e));
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = n.channelId;
  return (typeof r != "number" || !Number.isSafeInteger(r) || r === 0 || G.has(r)) && i("Invalid_request"), G.set(r, t), {
    async write(o) {
      G.has(r) || i("Cancelled");
      const s = typeof o != "string";
      s && !(o instanceof Uint8Array) && i("Invalid_request");
      const a = s ? Dt(o) : o;
      I(a) > 32768 && i("Resource_limit"), await l((c) => c.channelWrite(r, s, a));
    },
    async close() {
      G.delete(r) && await l((o) => o.channelClose(r));
    }
  };
}
function xe(e, t) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(e) || !Array.isArray(t) || t.length > 64 || t.some((n) => typeof n != "string" || n.includes("\0"))) && i("Invalid_request"), [...t];
}
const Et = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Ut = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ze(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  for (const c of Object.keys(n))
    ["url", "method", "headers", "body"].includes(c) || i("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && i("Invalid_request"), I(n.url) > 2048 && i("Resource_limit");
  const o = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Et.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && i("Invalid_request");
    const c = Object.entries(n.headers);
    c.length > 32 && i("Resource_limit");
    const u = /* @__PURE__ */ new Set();
    for (const [f, d] of c) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(f) || I(f) > 64 || typeof d != "string" || /[\u0000-\u001f\u007f]/.test(d)) && i("Invalid_request"), I(d) > 2048 && i("Resource_limit");
      const k = f.toLowerCase();
      (Ut.has(k) || u.has(k)) && i("Invalid_request"), u.add(k), s[f] = d;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && i("Invalid_request"), I(n.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: n.url, method: o, headers: s };
  return typeof n.body == "string" && (a.body = n.body), g(a);
}
function zt(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && i("Invalid_request"), A({
    status: n.status,
    headers: Ge(n.headers),
    body: n.body
  });
}
const de = /* @__PURE__ */ new Map();
function Rt(e) {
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
async function $t(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = de.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ge(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (de.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (de.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function ot(e, t) {
  const n = g(e), r = t === "popup" ? ["key", "title", "width", "height", "chrome"] : t === "pane" ? ["key", "title", "agentOpen"] : ["key", "title"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || n.agentOpen !== void 0 && typeof n.agentOpen != "boolean" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (I(n.key) > 64 || I(n.title) > 128) && i("Resource_limit");
  const o = { key: n.key, title: n.title, kind: t };
  return typeof n.agentOpen == "boolean" && Object.assign(o, { agentOpen: n.agentOpen }), typeof n.width == "number" && (o.width = n.width), typeof n.height == "number" && (o.height = n.height), typeof n.chrome == "string" && (o.chrome = n.chrome), o;
}
async function ie(e, t, n) {
  typeof t != "function" && i("Invalid_request");
  const r = ot(e, n), o = r.key, s = N?.workspace?.operations.includes("UI.surfaceActions") ?? !1, a = s ? await Re(async (c) => {
    (!c || typeof c != "object" || Array.isArray(c) || c.key !== o || typeof c.action != "number") && i("Invalid_request"), await E.get(o)?.pane?.actions.get(c.action)?.(c.args);
  }) : void 0;
  try {
    const c = a === void 0 ? r : { ...r, actionSlot: a };
    await l((u) => u.registerSurface(c));
  } catch (c) {
    throw a !== void 0 && Ae([Promise.resolve(a)]), c;
  }
  await qe(o, t, !0, s);
}
async function Mt(e, t) {
  const n = ot(e, "pane");
  typeof t != "function" && i("Invalid_request");
  const r = N?.workspace?.operations.includes("UI.paneFactory.v2") ?? !1, o = N?.workspace?.operations.includes("UI.paneFactory.v3") ?? !1, s = /* @__PURE__ */ new Map(), a = async (u) => {
    for (const f of u)
      try {
        await f();
      } catch (d) {
        B("error", [d]);
      }
    u.clear();
  }, c = await Re(async (u) => {
    (!u || typeof u != "object" || Array.isArray(u) || typeof u.key != "string" || !/^:[0-9]+$/.test(u.key)) && i("Invalid_request");
    const f = u.key, d = s.get(f);
    if (r && typeof u.action == "number") {
      d && E.has(f) && (o && u.action === 0 ? d.update(!0, u.args) : await E.get(f)?.pane?.actions.get(u.action)?.(u.args));
      return;
    }
    typeof u.opened != "boolean" && i("Invalid_request");
    const k = () => {
      E.delete(f), Y.delete(f), r || nt(f, /* @__PURE__ */ new Map());
    };
    if (!u.opened) {
      k(), s.delete(f), d && await a(d.handlers);
      return;
    }
    if (typeof u.visible == "boolean") {
      if (!d) return;
      if (!u.visible) {
        k(), d.update(!1);
        return;
      }
    } else d && E.has(f) && i("Invalid_request");
    const q = d?.handlers ?? /* @__PURE__ */ new Set();
    try {
      let x = d;
      if (x)
        x.update(!0);
      else {
        const te = /* @__PURE__ */ new Set();
        let Z = { visible: !0, focused: !1, size: null };
        const ne = t({
          id: f,
          paneId: typeof u.paneId == "string" ? u.paneId : void 0,
          onClose: (C) => {
            q.add(C);
          },
          onViewChange(C) {
            return o || i("Unsupported"), C(Z), te.add(C), () => {
              te.delete(C);
            };
          }
        });
        typeof ne != "function" && i("Invalid_request"), x = { build: ne, handlers: q, update(C, D) {
          if (D && typeof D == "object" && !Array.isArray(D) && typeof D.focused == "boolean" && typeof D.width == "number" && typeof D.height == "number")
            Z = { visible: C, focused: D.focused, size: { width: D.width, height: D.height } };
          else {
            if (C === Z.visible) return;
            Z = { visible: C, focused: !1, size: null };
          }
          for (const ge of te)
            try {
              ge(Z);
            } catch (v) {
              B("error", [v]);
            }
        } };
      }
      await qe(f, x.build, !0, r), s.set(f, x);
    } catch (x) {
      throw d || await a(q), x;
    }
  });
  try {
    const u = { ...n, instanceSlot: c, ...r ? { instanceVersion: o ? 3 : 2 } : {} };
    await l((f) => f.registerSurface(u));
  } catch (u) {
    throw Ae([Promise.resolve(c)]), u;
  }
}
function _(e, ...t) {
  const n = g([e, ...t]);
  return l((r) => r.graphSchema(n));
}
const he = /* @__PURE__ */ new Set();
function Je(e) {
  typeof e != "function" && i("Invalid_request"), (!N?.grantedCapabilities.includes("graph_read") || !N.grantedCapabilities.includes("db_query")) && i("Permission_denied"), fe.has("db") || W("db", async (n) => {
    for (const r of [...he])
      he.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return he.add(t), () => {
    he.delete(t);
  };
}
let Wt = 0;
const be = /* @__PURE__ */ new Set();
async function Nt(e, t) {
  const { query: n, limit: r = 64 } = e, o = g(e.inputs ?? []);
  (!n || typeof n != "string" || !Array.isArray(o) || !Number.isInteger(r) || r < 1 || r > 128 || typeof t != "function") && i("Invalid_request"), await Pe("query", async (d) => {
    for (const k of [...be])
      if (be.has(k))
        try {
          await k(d.reset === !0);
        } catch (P) {
          B("error", [P]);
        }
  });
  const s = ++Wt;
  let a = 0, c = !1;
  const u = async (d) => {
    const k = await l((q) => q.queryWindow([s, d ? 0 : a, r, n, o]));
    if (c || k === null) return;
    const P = k;
    await t(P), a = P.revision;
  }, f = async () => {
    c || (c = !0, be.delete(u), await l((d) => d.queryWindow([s])));
  };
  try {
    return await u(!0), be.add(u), f;
  } catch (d) {
    throw await f(), d;
  }
}
async function F(e, t, n = "") {
  (typeof t != "string" || !t || typeof n != "string") && i("Invalid_request"), await l((r) => r.workspace(e, t, n));
}
async function Ue() {
  return await l((t) => t.workspace("snapshot", "", ""));
}
const we = /* @__PURE__ */ new Set();
async function Ft(e) {
  typeof e != "function" && i("Invalid_request"), await Pe("workspace", async () => {
    if (!we.size) return;
    const r = await Ue();
    for (const o of we)
      try {
        await o(r);
      } catch (s) {
        B("error", [s]);
      }
  });
  let t;
  const n = async (r) => {
    const o = JSON.stringify(r);
    o !== t && (await e(r), t = o);
  };
  return await n(await Ue()), we.add(n), () => {
    we.delete(n);
  };
}
const m = A({
  ready: mt,
  provideModel: Xe,
  get baseInfo() {
    return N || i("Invalid_request"), N;
  },
  Workspace: A({
    snapshot: Ue,
    /** Delivers an initial snapshot. Dispose when the owning view closes. */
    onChanged: Ft,
    activateTab: (e) => F("activateTab", e),
    closeTab: (e) => F("closeTab", e),
    moveTab: (e, t) => F("moveTab", e, t),
    newTab: (e) => F("newTab", e),
    focusPane: (e) => F("focusPane", e),
    closePane: (e) => F("closePane", e),
    openPane: (e) => F("openPane", $(e)),
    split: (e) => F("split", e),
    addSidebarWidget(e, t) {
      return M(ie({ key: e, title: e }, t, "sidebar-widget"));
    },
    /** Supply ordered built-in sections or replace the entire sidebar content
     * with a reactive view. The host keeps the window controls and resize handle. */
    registerSidebar(e, t) {
      return typeof t == "function" ? M(ie({ key: e, title: e }, t, "sidebar")) : l((n) => n.registerWorkspaceProvider("sidebar", $(e), () => t));
    },
    /** Add a short label to each visible tab. The host handles focus, drag and close. */
    registerTabBadge(e, t) {
      return typeof t != "function" && i("Invalid_request"), l((n) => n.registerWorkspaceProvider(
        "workspace.tab",
        $(e),
        ({ input: r }) => ({ badge: t(r) })
      ));
    },
    registerLayout(e, t) {
      return (!t || typeof t.tabs != "function" || typeof t.arrange != "function" || typeof t.canvas != "function") && i("Invalid_request"), l((n) => n.registerWorkspaceProvider("layout", $(e), (r) => {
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
  Flashcards: A({
    addReviewWidget(e, t) {
      return M(ie({ key: e, title: e }, t, "review-widget"));
    },
    /** Reorder the native controls without access to the card or its schedule. */
    registerAnswerFooter(e, t) {
      return typeof t != "function" && i("Invalid_request"), l((n) => n.registerWorkspaceProvider(
        "flashcards.answer.footer",
        $(e),
        ({ input: r }) => t(r)
      ));
    }
  }),
  Editor: A({
    getAllTags: () => _("getAllTags"),
    getAllProperties: () => _("getAllProperties"),
    getTagsByName: (e) => _("getTagsByName", e),
    getTag: (e) => _("getTag", y(e)),
    getTagObjects: (e) => _("getTagObjects", y(e)),
    getProperty: (e) => _("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return _("createTag", e, r);
      const o = g(n);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), se(s.name);
      return _("createTagWithProperties", e, r, o);
    },
    upsertProperty(e, t = {}, n = {}) {
      return _("upsertProperty", e, t, n);
    },
    removeProperty: (e) => _("removeProperty", e),
    addBlockTag(e, t) {
      return _("addBlockTag", y(e), y(t));
    },
    removeBlockTag(e, t) {
      return _("removeBlockTag", y(e), y(t));
    },
    addTagProperty(e, t) {
      return _("addTagProperty", y(e), y(t));
    },
    removeTagProperty(e, t) {
      return _("removeTagProperty", y(e), y(t));
    },
    addTagExtends(e, t) {
      return _("addTagExtends", y(e), y(t));
    },
    removeTagExtends(e, t) {
      return _("removeTagExtends", y(e), y(t));
    },
    setPropertyNodeTags(e, t) {
      return _("setPropertyNodeTags", y(e), t);
    },
    addPropertyValueChoices(e, t) {
      return _("addPropertyValueChoices", y(e), t.map(y));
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
      const r = y(e), o = pt(t), s = gt(n);
      return l((a) => a.insertBatchBlock(r, o, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = y(e), o = H(t), s = He(n);
      return l(
        (a) => a.insertPageBlock(r, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = y(e), o = H(t), s = He(n);
      return l(
        (a) => a.insertPageBlock(r, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = y(e), r = ce(t, !0);
      return l((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = y(e), r = ce(t);
      return l((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = y(e), o = H(t), s = g(n);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...c } = s, u = ce(a), f = Te(c);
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
      const n = y(e), r = yt(t);
      return l((o) => o.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = y(e);
      return l((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = y(e);
      return l((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = y(e);
      return l((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = y(e);
      return l((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = y(e), o = y(t), s = g(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, c]) => !["before", "children"].includes(a) || typeof c != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), l((a) => a.moveBlock(r, o, s));
    },
    createPage(e, t, n = {}) {
      const r = H(e), o = g(n);
      if (r.trim() || i("Invalid_request"), t !== void 0) {
        const s = g(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), Te({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return l((s) => s.createPage(r, o));
    },
    renamePage(e, t) {
      const n = y(e), r = H(t);
      return r.trim() || i("Invalid_request"), l((o) => o.renamePage(n, r));
    },
    deletePage(e) {
      const t = y(e);
      return l((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = y(e);
      return l((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = y(e);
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
      const n = Fe(t), r = y(e);
      return l(
        (o) => n ? o.getBlockTree(r) : o.getBlock(r)
      );
    },
    getPage(e, t) {
      Fe(t) && i("Unsupported");
      const n = y(e);
      return l((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = y(e);
      return l((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = y(e), o = H(t), s = Te(n);
      return l((a) => a.insertBlock(r, o, s));
    },
    updateBlock(e, t, n = {}) {
      const r = y(e), o = H(t), s = g(n);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const c of Object.keys(s))
        c === "schema" && i("Unsupported"), c !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [c, u] of Object.entries(a))
        se(c), u !== null && !["string", "number", "boolean"].includes(typeof u) && i("Unsupported");
      return l(
        (c) => c.updateBlock(
          r,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const o = y(e), s = se(t), a = g(n);
      if (a === null && i("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const c = g(r ?? {});
        for (const [u, f] of Object.entries(c))
          (!["reset", "entityId"].includes(u) || typeof f != "boolean") && i("Invalid_request");
        return _(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          c.reset ?? !1,
          c.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), ht(r, ["reset", "entityId"], !0), l((c) => c.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const n = y(e), r = se(t);
      return l((o) => o.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = y(e);
      return l((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return pe("block-context-menu", e, t);
    }
  }),
  DB: A({
    watchQuery: Nt,
    onChanged: Je,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), Je(({ blocks: n, txData: r, txMeta: o }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, o);
      });
    },
    q: Ke,
    datascriptQuery: Ke,
    querySimple: qt
  }),
  state: Tt,
  ui: b,
  useSettingsSchema(e) {
    if (!V) return Promise.reject(new j("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((n) => {
      const r = g(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && i("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && i("Invalid_request"), r;
    });
    return l((n) => n.useSettingsSchema(t));
  },
  Settings: A({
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
      const n = g(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && i("Unsupported"), l((r) => r.updateSetting(e, n));
    }
  }),
  Terminal: A({
    async open(e, t) {
      const n = xe(e, t);
      await l((r) => r.terminalOpen(e, n));
    }
  }),
  Process: A({
    async exec(e, t) {
      const n = xe(e, t), r = g(await l((o) => o.processExec(e, n)));
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.stdout != "string" || typeof r.stderr != "string" || typeof r.code != "number" || !Number.isInteger(r.code)) && i("Invalid_request"), { stdout: r.stdout, stderr: r.stderr, code: r.code };
    },
    async spawn(e, t, n = {}) {
      const r = xe(e, t), { onStdout: o, onStderr: s, onExit: a, onError: c } = n, u = await Oe((f) => f.processSpawn(e, r), (f) => {
        if (f.type === "stdout" && typeof f.data == "string") return o?.(f.data);
        if (f.type === "stderr" && typeof f.data == "string") return s?.(f.data);
        if (f.type === "exit" && typeof f.code == "number") return a?.(f.code);
        if (f.type === "error") return c?.(new j("Runtime_failure"));
      });
      return A({ write: (f) => u.write(f), close: u.close });
    }
  }),
  Network: A({
    async connectWebSocket(e, t) {
      (typeof e != "string" || typeof t?.onMessage != "function") && i("Invalid_request");
      const { onOpen: n, onMessage: r, onClose: o, onError: s } = t, a = await Oe((c) => c.socketConnect(e), (c) => {
        if (c.type === "open") return n?.();
        if (c.type === "text" && typeof c.data == "string") return r(c.data);
        if (c.type === "binary" && typeof c.data == "string") return r(Bt(c.data));
        if (c.type === "exit") return o?.();
        if (c.type === "error") return s?.(new j("Runtime_failure"));
      });
      return A({ send: a.write, close: a.close });
    },
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ze(e);
      return zt(await l((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = Ze(e), r = Rt(t);
      await Pe("network", $t);
      const o = g(await l((a) => a.networkFetchStream(n)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return de.set(s, r), A({
        streamId: s,
        async cancel() {
          de.delete(s), await l((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: A({
    /** Register before publishing a column with this key. Requires editor-command. */
    registerLayout(e, t) {
      return (!t || typeof t.widths != "function" || typeof t.layout != "function") && i("Invalid_request"), l((n) => n.registerWorkspaceProvider("ui.layout", $(e), (r) => r.method === "widths" ? t.widths(r.input) : t.layout(r.input)));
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
      const o = await l((a) => a.showToast(e, r)), s = g(o);
      return typeof s.key == "string" ? s.key : "";
    },
    async setTree(e, t) {
      const n = $(e), r = E.get(n);
      await qe(n, () => t, !1, !!r?.pane);
    },
    /* a popup surface floats anchored below the toolbar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    popup(e, t) {
      return M(ie(e, t, "popup"));
    },
    /** Add a searchable, restorable destination to the workspace. All
     * openings of this surface share its reactive state. */
    pane(e, t) {
      return M(ie(e, t, "pane"));
    },
    /** Create state once per opening. Switching tabs does not close the pane. */
    paneFactory(e, t) {
      return M(Mt(e, t));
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
      const n = $(e);
      (typeof t != "string" || t.length === 0 || I(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = $(e);
      (typeof t != "string" || t.length === 0 || I(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return W("key", e);
    }
  }),
  App: A({
    async onInterval(e, t) {
      return (!Number.isInteger(e) || e < 500 || e > 6e4 || typeof t != "function") && i("Invalid_request"), (await Oe((r) => r.channelTimer(e), (r) => {
        if (r.type === "tick") return t();
      })).close;
    },
    navigate(e) {
      return l((t) => t.navigate(Ct(e)));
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
      return pe("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return pe("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return pe("command-palette", e, t);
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
      const e = g(await l((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    }
  }),
  Commands: A({
    registerEditorCommand(e, t) {
      if (!V) return Promise.reject(new j("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const n = g(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (I(n.key) > 64 || I(n.label) > 128) && i("Resource_limit");
      const r = { key: n.key, label: n.label };
      return l(
        (o) => o.registerEditorCommand(
          r,
          (s) => ye(s, async () => {
            const a = await t();
            return g(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: m });
Object.defineProperty(globalThis, "console", {
  value: A({
    log: (...e) => B("info", e),
    info: (...e) => B("info", e),
    warn: (...e) => B("warn", e),
    error: (...e) => B("error", e),
    debug: (...e) => B("debug", e)
  })
});
async function it() {
  for (; ; ) {
    for (; ee.size; ) await Promise.allSettled([...ee]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), ee.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ye(e, t) {
  X && i("Invalid_request"), X = e;
  try {
    const n = await t();
    return $e(), await it(), n;
  } finally {
    try {
      for (; ue.length; ) {
        const n = ue.shift();
        await l((r) => r.log(n.level, n.text));
      }
      if (Q) {
        const n = Q;
        Q = 0, await l(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ue.length = 0, De = 0, Q = 0, X = null;
    }
  }
}
async function Vt(e) {
  if (V && i("Invalid_request"), ke) return [];
  V = !0;
  try {
    return await ye(e, async () => {
      N = bt(await l((n) => n.getPluginInfo())), ke = !0;
      const t = [];
      for (const n of Ce.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(N);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), le.size && await Qe(), await it(), [];
    });
  } catch (t) {
    for (const n of Ce.splice(0))
      n.reject(t);
    throw t;
  } finally {
    V = !1;
  }
}
const Ht = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
function Kt(e) {
  const t = new Date(e.getFullYear(), 0, 1);
  return Math.floor((e.getTime() - t.getTime()) / 864e5 / 7) + 1;
}
function Lt(e) {
  const t = new Date(Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())), n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  const r = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - r.getTime()) / 864e5 + 1) / 7);
}
m.ready(async () => {
  await m.useSettingsSchema([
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
  const e = /* @__PURE__ */ new Date(), t = m.state(e.getFullYear()), n = m.state(e.getMonth() + 1), r = m.state({}), o = m.state(!1), s = m.state({}), a = m.state(!1);
  let c = 0;
  async function u() {
    s.value = await m.Settings.all();
  }
  async function f() {
    const v = ++c;
    o.value = !0, a.value = !1;
    const p = t.value * 100 + n.value;
    try {
      const O = await m.DB.q(
        `[:find ?d :where [?p :block/journal-day ?d] [(>= ?d ${p}01)] [(<= ?d ${p}31)]]`
      ), z = {};
      if (Array.isArray(O))
        for (const S of O) {
          const re = Array.isArray(S) ? S[0] : S;
          typeof re == "number" && (z[String(re)] = !0);
        }
      v === c && (r.value = z);
    } catch {
      v === c && (a.value = !0);
    } finally {
      v === c && (o.value = !1);
    }
  }
  function d(v) {
    let p = n.value + v, O = t.value;
    p < 1 ? (p = 12, O -= 1) : p > 12 && (p = 1, O += 1), n.value = p, t.value = O, f();
  }
  function k(v) {
    const p = n.value < 10 ? `0${n.value}` : `${n.value}`, O = v < 10 ? `0${v}` : `${v}`;
    m.App.navigate({
      kind: "journal",
      date: `${t.value}-${p}-${O}`
    }), s.value.keepOpenOnSelect !== !0 && m.UI.setPopupVisible("main", !1);
  }
  const P = [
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
  ], q = "#ed7722";
  await m.UI.popup({ key: "main", title: "Calendar" }, () => {
    const v = (parseInt(String(s.value.firstDayOfWeek ?? "1"), 10) - 1) % 7, p = s.value.showWeekNumbers === !0 || s.value.showIsoWeeknumbers === !0, O = s.value.showIsoWeeknumbers === !0, z = [];
    for (let T = 0; T < 7; T++) z.push(Ht[(v + T) % 7]);
    const S = new Date(t.value, n.value, 0).getDate(), je = (new Date(t.value, n.value - 1, 1).getDay() - v + 7) % 7, L = /* @__PURE__ */ new Date(), oe = L.getFullYear() === t.value && L.getMonth() + 1 === n.value, st = p ? 8 : 7, J = [];
    p && J.push(b.text({ content: "Wk", size: 11, color: "muted-foreground", align: "center" }));
    for (const T of z)
      J.push(b.text({ content: T, size: 11, weight: 600, color: "muted-foreground", align: "center" }));
    const Se = [];
    let R = [];
    for (let T = 0; T < je; T++) R.push(0);
    for (let T = 1; T <= S; T++)
      R.push(T), R.length === 7 && (Se.push(R), R = []);
    if (R.length > 0) {
      for (; R.length < 7; ) R.push(0);
      Se.push(R);
    }
    for (const T of Se) {
      const at = T.find((U) => U > 0) ?? 1, Me = new Date(t.value, n.value - 1, Math.max(at, 1));
      p && J.push(
        b.text({ content: String(O ? Lt(Me) : Kt(Me)), size: 11, color: "muted-foreground", align: "center" })
      );
      for (const U of T) {
        if (U === 0) {
          J.push(b.spacer(34));
          continue;
        }
        const ct = `${t.value}${n.value < 10 ? "0" : ""}${n.value}${U < 10 ? "0" : ""}${U}`, ut = r.value[ct] === !0, lt = oe && L.getDate() === U, ft = U;
        J.push(
          b.button({
            label: `day ${U}`,
            variant: "ghost",
            onPress: () => k(ft),
            children: [
              b.column({ cross: "center", gap: 0, width: 28, height: 34 }, [
                lt ? b.row({ width: 26, height: 26, cornerRadius: 13, main: "center", cross: "center", background: "primary" }, [
                  b.text({ content: String(U), size: 14, lineHeight: 26, color: "primary-foreground", weight: 600, align: "center" })
                ]) : b.text({ content: String(U), size: 14, lineHeight: 26, weight: 500, align: "center" }),
                ut ? b.text({ content: "•", size: 12, lineHeight: 8, color: q, align: "center" }) : b.spacer(8)
              ])
            ]
          })
        );
      }
    }
    return b.column({ gap: 6, padding: 4, width: 276 }, [
      b.row({ cross: "center", gap: 4, height: 30 }, [
        b.button({
          label: "previous month",
          icon: "chevron-left",
          variant: "ghost",
          onPress: () => d(-1)
        }),
        b.spacer({ fraction: 1 }),
        b.text({ content: `${P[n.value - 1]} ${t.value}`, weight: 600, align: "center" }),
        b.spacer({ fraction: 1 }),
        b.button({
          label: "next month",
          icon: "chevron-right",
          variant: "ghost",
          onPress: () => d(1)
        })
      ]),
      b.grid({ columns: st, gap: 2 }, J),
      ...a.value ? [b.row({ gap: 8, cross: "center" }, [
        b.text({ content: "Could not load journals.", size: 12 }),
        b.button({ label: "Retry", variant: "outline", onPress: f })
      ])] : [b.text({ content: o.value ? "Loading journals…" : "• Journal entry", size: 12, color: "muted-foreground", align: "center" })]
    ]);
  }), await u(), await f(), await m.App.onGraphChanged(() => {
    f();
  }), await m.App.onSettingsChanged(() => {
    u();
  });
  function x(v) {
    const p = /* @__PURE__ */ new Date();
    p.setDate(p.getDate() + v);
    const O = p.getMonth() + 1 < 10 ? `0${p.getMonth() + 1}` : `${p.getMonth() + 1}`, z = p.getDate() < 10 ? `0${p.getDate()}` : `${p.getDate()}`;
    return `${p.getFullYear()}-${O}-${z}`;
  }
  function te() {
    const v = /* @__PURE__ */ new Date();
    t.value = v.getFullYear(), n.value = v.getMonth() + 1, f(), m.App.navigate({ kind: "journal", date: x(0) });
  }
  await m.App.registerToolbarItem(
    { key: "open-calendar", label: "Open calendar", icon: "calendar-event" },
    () => {
      const v = /* @__PURE__ */ new Date();
      t.value = v.getFullYear(), n.value = v.getMonth() + 1, f();
    }
  ), (await m.Settings.all()).showTodayBtn !== !1 && await m.App.registerToolbarItem(
    { key: "goto-today", label: "Today's journal", icon: "edit-circle" },
    () => {
      te();
    }
  );
  async function ne(v) {
    let p = /* @__PURE__ */ new Date();
    try {
      const L = await m.Editor.getCurrentPage();
      if (L && typeof L.journalDay == "number") {
        const oe = String(L.journalDay);
        p = new Date(
          parseInt(oe.slice(0, 4), 10),
          parseInt(oe.slice(4, 6), 10) - 1,
          parseInt(oe.slice(6, 8), 10)
        );
      }
    } catch {
    }
    const O = p.getMonth() + 1 < 10 ? `0${p.getMonth() + 1}` : `${p.getMonth() + 1}`, z = p.getDate() < 10 ? `0${p.getDate()}` : `${p.getDate()}`, S = /* @__PURE__ */ new Date(`${p.getFullYear()}-${O}-${z}T00:00:00`);
    S.setDate(S.getDate() + v);
    const re = S.getMonth() + 1 < 10 ? `0${S.getMonth() + 1}` : `${S.getMonth() + 1}`, je = S.getDate() < 10 ? `0${S.getDate()}` : `${S.getDate()}`;
    m.App.navigate({ kind: "journal", date: `${S.getFullYear()}-${re}-${je}` });
  }
  const C = await m.Settings.all(), D = String(C.hotkeyPrevDay ?? "mod+shift+left"), ge = String(C.hotkeyNextDay ?? "mod+shift+right");
  D && await m.App.registerShortcut(
    { key: "prev-journal", label: "Go to previous day journal", binding: D },
    () => {
      ne(-1);
    }
  ), ge && await m.App.registerShortcut(
    { key: "next-journal", label: "Go to next day journal", binding: ge },
    () => {
      ne(1);
    }
  ), await m.Commands.registerEditorCommand(
    { key: "calendar-refresh", label: "Calendar: refresh" },
    () => (f(), [])
  );
});
export {
  Vt as run
};
