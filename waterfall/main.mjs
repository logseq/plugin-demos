const Se = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "assets",
  "network",
  "local_services"
], Te = [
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
class _ extends Error {
  constructor(t, r) {
    super(r ? t + ": " + r : t), this.code = t, this.name = "PluginError";
  }
}
const Xe = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new _(e);
}
function b(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && i("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function g(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function o(a) {
    const c = b(a);
    return r += c, (c > 32768 || r > 65536) && i("Resource_limit"), a;
  }
  function s(a, c) {
    if ((++t > 4096 || c > 16 || (r += 16) > 65536) && i("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return o(a);
    if (typeof a == "number")
      return Number.isFinite(a) || i("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && i("Invalid_request");
    const u = Array.isArray(a), f = Object.getPrototypeOf(a);
    (u ? f !== Array.prototype : f !== Object.prototype && f !== null) && i("Invalid_request"), n.add(a);
    try {
      const d = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(d).some((q) => typeof q != "string") && i("Invalid_request"), u)
        return a.length > 4096 && i("Resource_limit"), Object.keys(d).length !== a.length + 1 && i("Invalid_request"), Array.from({ length: a.length }, (q, I) => {
          const P = d[String(I)];
          return (!P || !("value" in P)) && i("Invalid_request"), s(P.value, c + 1);
        });
      const w = /* @__PURE__ */ Object.create(null);
      for (const q of Object.keys(d)) {
        const I = d[q];
        "value" in I || i("Invalid_request"), I.value !== void 0 && (w[o(q)] = s(I.value, c + 1));
      }
      return w;
    } finally {
      n.delete(a);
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
function xe(e) {
  if (e === void 0) return !1;
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Ye(e) {
  typeof e != "string" && i("Invalid_request"), g(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || i("Invalid_request"), t;
}
function k(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && i("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function Ne(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function pe(e) {
  const t = g(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && i("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function J(e, t = !1) {
  const r = g(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && i("Resource_limit");
  for (const [o, s] of n)
    Z(o), s === null ? t || i("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported");
  return Object.fromEntries(n);
}
function et(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && i("Invalid_request"), r === "keepUUID" && n && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function tt(e) {
  const t = g(e);
  let r = 0, n = 0;
  const o = (s) => {
    ++r > 32 && i("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
    for (const c of Object.keys(s))
      (c === "uuid" || c === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(c) || i("Invalid_request");
    typeof s.content != "string" && i("Invalid_request");
    const a = J(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && i("Resource_limit"), "children" in s && !Array.isArray(s.children) && i("Invalid_request"), {
      content: B(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function Oe(e) {
  const t = g(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && i("Invalid_request"), J("properties" in t ? t.properties : {});
}
function Z(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), b(e) > 64 && i("Resource_limit"), e;
}
function B(e) {
  return typeof e != "string" && i("Invalid_request"), g(e);
}
function rt(e, t, r = !1) {
  if (e === void 0) return;
  const n = g(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  for (const [o, s] of Object.entries(n))
    t.includes(o) || i("Invalid_request"), r && typeof s != "boolean" && i("Invalid_request"), (!r || s !== !1) && i("Unsupported");
}
function nt(e) {
  const t = e.grantedCapabilities;
  Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Se.length || t.some((n) => !Se.includes(n)) || new Set(t).size !== t.length) && i("Invalid_request");
  const r = e.workspace;
  return r !== void 0 && (!Number.isSafeInteger(r?.version) || r.version < 1 || !Array.isArray(r.operations) || r.operations.some((n) => typeof n != "string") || r.granted !== t.includes("editor_command")) && i("Invalid_request"), k({
    workspace: r && Object.freeze({
      version: r.version,
      granted: r.granted,
      operations: Object.freeze([...r.operations])
    }),
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let F = null, C = null, le = !1, D = !1;
const $ = /* @__PURE__ */ new Set(), me = [], X = [];
let ve = 0;
function O(e) {
  return $.add(e), Promise.prototype.then.call(
    e,
    () => $.delete(e),
    () => $.delete(e)
  ), e;
}
class ot extends Promise {
  then(t, r) {
    return O(super.then(t, r));
  }
}
function l(e) {
  if (!F) return Promise.reject(new _("Invalid_request"));
  const t = e(F).catch((r) => {
    throw typeof r == "string" && Xe.has(r) ? new _(r) : r;
  });
  return O(t);
}
const Y = /* @__PURE__ */ new Map();
function He() {
  return A("external-model", ({ key: e, payload: t }) => {
    if (typeof e == "string" && (typeof t == "string" || t === null))
      return Y.get(e)?.(t);
  });
}
function Fe(e) {
  const t = !Y.size;
  for (const [r, n] of Object.entries(e))
    typeof n == "function" && Y.set(r, n);
  return t && Y.size && le && !D && He(), U;
}
function it(e, t) {
  if (typeof e == "function") t = e;
  else if (e && typeof e == "object")
    Fe(e);
  else if (e !== void 0)
    return Promise.reject(new _("Unsupported"));
  return t !== void 0 && typeof t != "function" ? Promise.reject(new _("Unsupported")) : le ? t === void 0 ? Promise.resolve() : Promise.reject(new _("Unsupported")) : new ot(
    (r, n) => me.push({ callback: t, resolve: r, reject: n })
  );
}
const st = 32, at = 8192, ct = 2048;
let H = 0;
function ut(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(g(e));
  } catch (t) {
    if (t instanceof _) return `<${t.code}>`;
    throw t;
  }
}
function lt(e, t) {
  let r = 0, n = "";
  for (const o of e) {
    const s = o.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + a > t) break;
    n += o, r += a;
  }
  return n;
}
function j(e, t) {
  if (X.length >= st) {
    H++;
    return;
  }
  const r = lt(
    t.map(ut).join(" "),
    ct
  ), n = b(r);
  if (ve + n > at) {
    H++;
    return;
  }
  ve += n, X.push({ level: e, text: r });
}
function Ce(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const r = g({ query: e, inputs: t });
  return l(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function ft(e) {
  const t = g(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && i("Unsupported");
  return l((r) => r.querySimple(t));
}
const qe = /* @__PURE__ */ new Map(), fe = /* @__PURE__ */ new Map(), ce = /* @__PURE__ */ new Map();
function $e(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Ae(e) {
  return l(
    (t) => t.allocateCallback(
      (r, n) => te(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function dt(e, t, r) {
  const n = $e(e);
  r.set(n, t);
  let o = fe.get(n);
  return o || (o = Ae((s) => {
    const a = qe.get(n);
    if (a) return a(s);
  }), fe.set(n, o)), o;
}
function Le(e) {
  qe.delete(e);
  const t = fe.get(e);
  return t ? (fe.delete(e), t) : null;
}
function ye(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((r) => r.releaseCallbacks(t))).catch(
    (t) => j("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function yt(e, t) {
  const r = ce.get(e), n = [];
  for (const o of t.keys())
    if (!r || !r.has(o)) {
      const s = Le(o);
      s && n.push(s);
    }
  ye(n);
}
function Ke(e, t) {
  const r = [];
  for (const n of [...ce.get(e) ?? []])
    if (!t.has(n)) {
      const o = Le(n);
      o && r.push(o);
    }
  for (const [n, o] of t) qe.set(n, o);
  t.size === 0 ? ce.delete(e) : ce.set(e, new Set(t.keys())), ye(r);
}
let Ee = 0;
async function ue(e, t, r, n, o) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && R.has(e))
    return o.add(e), ue(e.value, t, r, n, o);
  if (typeof e == "function") {
    if ("actions" in n) {
      if (n.actions.size >= 1024)
        throw new RangeError("A pane can have at most 1024 actions. Render fewer rows at once.");
      const s = $e(r);
      if (n.fields.has(s)) throw new RangeError("Duplicate button actionKey in one surface.");
      const a = S.get(r[0])?.pane?.fields.get(s) ?? ++Ee;
      return n.fields.set(s, a), n.actions.set(a, e), { slot: a };
    }
    return { slot: await dt(r, e, n) };
  }
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return b(e) > 65536 && i("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || i("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && i("Resource_limit");
    const s = [];
    for (let a = 0; a < e.length; a++)
      s.push(await ue(e[a], t + 1, [...r, String(a)], n, o));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && i("Invalid_request");
    const a = /* @__PURE__ */ Object.create(null);
    for (const c of Object.keys(e)) {
      b(c) > 128 && i("Resource_limit");
      const u = e[c];
      if (u === void 0 || c === "actionKey" && e.type === "button") continue;
      let f = [...r, c];
      if (c === "onPress") {
        const d = e.actionKey;
        f = typeof d == "string" ? [r[0], "button", d] : [r[0], "press", String(++Ee)];
      }
      a[c] = await ue(u, t + 1, f, n, o);
    }
    return a;
  }
  i("Invalid_request");
}
const S = /* @__PURE__ */ new Map(), M = /* @__PURE__ */ new Set();
let ke, de = 0;
const R = /* @__PURE__ */ new WeakMap();
let Ie = !1;
function Pe() {
  !F || Ie || !M.size || (Ie = !0, O(Promise.resolve().then(gt)));
}
async function ge(e, t, r = !1, n = !1) {
  const o = n ? { actions: /* @__PURE__ */ new Map(), fields: /* @__PURE__ */ new Map() } : /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), a = de;
  try {
    let c;
    ke = s;
    try {
      c = t();
    } finally {
      ke = void 0;
    }
    const u = typeof c?.then == "function", f = await ue(await c, 0, [e], o, s);
    if (await l((d) => d.setUiTree(e, f)), !("actions" in o)) Ke(e, o);
    else if (!r) {
      const d = S.get(e);
      d && (d.pane = o);
    }
    if (r) {
      const d = "actions" in o ? o : void 0;
      S.set(e, { build: t, reads: u ? null : s, pane: d }), de !== a && (u || [...s].some((w) => R.get(w) > a)) && (M.add(e), Pe());
    }
  } catch (c) {
    if (!("actions" in o)) yt(e, o);
    else if (c instanceof _ && c.code === "Resource_limit")
      throw new RangeError("Pane tree exceeds the size or depth limit.");
    throw c;
  }
}
async function gt() {
  for (; M.size; ) {
    const e = M.values().next().value;
    M.delete(e);
    const t = S.get(e);
    try {
      await ge(e, t.build, !0, !!t.pane);
    } catch (r) {
      t.reads = null, j("error", [r instanceof Error ? r : String(r)]);
    }
  }
  Ie = !1;
}
function ht(e) {
  let t = e;
  const r = {
    get value() {
      return ke?.add(r), t;
    },
    set value(n) {
      if (!Object.is(n, t)) {
        t = n, R.set(r, ++de);
        for (const [o, s] of S)
          (!s.reads || s.reads.has(r)) && M.add(o);
        Pe();
      }
    }
  };
  return R.set(r, de), r;
}
function E(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), b(e) > 64 && i("Resource_limit"), e;
}
function p(e, t) {
  for (const r of Object.keys(e))
    if (!t.includes(r))
      throw new _("Invalid_request", "Unknown UI prop " + r + ". Expected " + t.join(", "));
}
function h(e, t) {
  return Object.freeze({ type: e, ...t });
}
const Ve = [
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
], pt = [...Ve, "flexWrap"], bt = [...Ve, "layout"];
function Be(e, t, r) {
  if (Array.isArray(t)) return h(e, { children: t });
  if (p(t, e === "row" ? pt : bt), t.flexWrap !== void 0 && typeof t.flexWrap != "boolean" && !R.has(t.flexWrap))
    throw new TypeError("row.flexWrap must be a boolean");
  for (const n of ["width", "maxWidth", "height"]) {
    const o = t[n];
    if (!(o === void 0 || typeof o == "object" && R.has(o)) && (typeof o != "number" || !Number.isInteger(o) || o < 1 || o > 4096))
      throw new TypeError(e + "." + n + " must be an integer from 1 to 4096. Omit it to fit the parent.");
  }
  return h(e, { ...t, children: r ?? t.children });
}
function Ue(e, t) {
  if (p(t, e === "tab-list" ? ["items", "onSelect", "selected", "heading", "headingActions", "emptyLabel", "onClose", "onReorder"] : ["items", "onSelect"]), !Array.isArray(t.items)) throw new TypeError(e + ".items must be an array");
  if (t.items.length > 512) throw new _("Resource_limit", e + " accepts at most 512 items");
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
      p(u, ["label", "icon", "onPress"]);
    }
  }
  const n = /* @__PURE__ */ new Set(), o = t.items.map((u, f) => {
    const d = e + ".items[" + f + "]";
    if (!u || typeof u.id != "string" || !u.id || b(u.id) > 256 || n.has(u.id))
      throw new TypeError(d + ".id must be a unique nonempty string of at most 256 bytes");
    const { id: w, label: q, icon: I } = u;
    if (typeof q != "string" || !q) throw new TypeError(d + ".label must be a nonempty string");
    if (I !== void 0 && (typeof I != "string" || !/^[a-z0-9-]{1,64}$/.test(I)))
      throw new TypeError(d + ".icon must be a lowercase app icon name such as book-2");
    return n.add(w), { id: w, label: q, icon: I };
  }), { onSelect: s, onClose: a, onReorder: c } = t;
  return h(e, {
    ...t,
    items: o,
    onSelect: ({ id: u }) => s(u),
    onClose: a && (({ id: u }) => a(u)),
    onReorder: c && (({ id: u, targetId: f }) => c(u, f))
  });
}
const m = k({
  /** Use for a flashcard question and answer, or details of a selected result.
   * A single action is emphasized. Multiple actions share a two-column grid. */
  actionCard(e) {
    p(e, ["title", "body", "actions"]);
    const { title: t, body: r, actions: n = [] } = e;
    if (typeof t != "string" || !t) throw new TypeError("actionCard.title must be a nonempty string");
    if (r !== void 0 && typeof r != "string") throw new TypeError("actionCard.body must be a string");
    if (!Array.isArray(n)) throw new TypeError("actionCard.actions must be an array");
    const o = [m.text({ content: t, weight: 600 })];
    if (r && o.push(m.text(r)), n.length) {
      const s = n.map(({ label: a, variant: c, onPress: u }, f) => {
        if (typeof a != "string" || !a || typeof u != "function")
          throw new TypeError("actionCard.actions[" + f + "] requires a label and an onPress function");
        return m.button({ label: a, onPress: u, variant: c ?? (n.length === 1 ? "accent" : "default") });
      });
      o.push(s.length === 1 ? s[0] : m.grid({ columns: 2, gap: 6 }, s));
    }
    return m.column({ gap: 12, padding: 8 }, o);
  },
  shortcutDock(e) {
    return Ue("shortcut-dock", e);
  },
  /** Use for vertical tabs or selectable search results. Supply emptyLabel for no matches. */
  tabList(e) {
    return Ue("tab-list", e);
  },
  /** Root for registerSidebar views. Handles spacing and scrolling, including long results. */
  sidebar(e) {
    if (p(e, ["search", "shortcuts", "content"]), !e.content) throw new TypeError("sidebar.content requires a UI node");
    const t = [e.search, e.shortcuts, e.content].filter((r) => r !== void 0);
    return m.scroll(m.column({ paddingHorizontal: 12, paddingVertical: 10, gap: 12 }, t));
  },
  text(e) {
    return typeof e == "string" ? h("text", { content: e }) : (p(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), h("text", e));
  },
  button(e) {
    if (p(e, ["label", "onPress", "actionKey", "variant", "icon", "children"]), e.actionKey !== void 0 && (typeof e.actionKey != "string" || !e.actionKey || b(e.actionKey) > 256) && i("Invalid_request"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !Te.includes(e.variant))
      throw new _("Invalid_request", "button.variant must be one of " + Te.join(", "));
    return h("button", e);
  },
  searchField(e) {
    if (p(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function") throw new TypeError("searchField.onChange must be a function");
    if (e.onSubmit !== void 0 && typeof e.onSubmit != "function")
      throw new TypeError("searchField.onSubmit must be a function");
    return h("search-field", e);
  },
  input(e) {
    return p(e, ["value", "placeholder", "onChange", "onSubmit", "multiline"]), e.multiline !== void 0 && typeof e.multiline != "boolean" && i("Invalid_request"), typeof e.onChange != "function" && i("Invalid_request"), h("text-input", e);
  },
  checkbox(e) {
    return p(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && i("Invalid_request"), h("checkbox", e);
  },
  link(e) {
    return p(e, ["label", "url"]), h("link", e);
  },
  column(e, t) {
    return Be("column", e, t);
  },
  row(e, t) {
    return Be("row", e, t);
  },
  grid(e, t) {
    if (Array.isArray(e)) return h("grid", { columns: 1, children: e });
    p(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && R.has(r)) && i("Invalid_request"), h("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return p(e, ["diameter", "fill", "stroke", "strokeWidth"]), h("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return p(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && i("Invalid_request"), h("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? h("overlay", { children: e }) : (p(e, ["alignment", "children"]), h("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return p(e, ["alignment", "child"]), h("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return p(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && i("Invalid_request"), h("hoverable", e);
  },
  /** Keep sibling controls mounted as content changes. An end-anchored viewport
   * follows new output until scrolled away. Change resetToken to return to the anchor. */
  viewport(e, t) {
    p(t, ["anchor", "resetToken"]);
    const { anchor: r, resetToken: n } = t;
    return (r !== "start" && r !== "end" || !Number.isInteger(n) || n < 0 || n > 2147483647) && i("Invalid_request"), h("scroll", { child: e, anchor: r, resetToken: n });
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && R.has(t)) && i("Invalid_request"), h("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? h("canvas", { children: e }) : (p(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && i("Invalid_request"), h("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return p(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && i("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return p(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return p(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), h("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return p(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && i("Invalid_request"), h("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return p(e, ["tex", "display", "color", "fontSize"]), h("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? h("rich-text", { runs: e }) : (p(e, ["runs"]), h("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return p(e, ["key", "group", "child"]), h("drop-target", e);
  },
  dragSource(e) {
    p(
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
    return p(e, ["uuid", "editable"]), h("block", e);
  }
});
function re(e, t, r) {
  if (!D) return Promise.reject(new _("Unsupported"));
  typeof r != "function" && i("Invalid_request");
  const n = g(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || b(n.label) > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && i("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && i("Invalid_request");
  const o = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (o.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && (b(n.text) > 8 && i("Invalid_request"), o.text = n.text), n.flip === !0 && (o.flip = !0), typeof n.binding == "string" && (o.binding = n.binding), l(
    (s) => s.registerChrome(
      g(o),
      (a, c) => te(a, async () => (await r(c), []))
    )
  );
}
function wt(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const o = t.title, s = t.uuid;
    if (typeof o == "string" && o.length > 0 && n.length === 2)
      return { kind: r, title: o };
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    i("Invalid_request");
  }
  if (r === "block") {
    const o = t.uuid;
    if (typeof o == "string" && n.length === 2) return { kind: r, uuid: o };
    i("Invalid_request");
  }
  if (r === "journal") {
    const o = t.date;
    if (typeof o == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(o))
      return { kind: r, date: o };
    i("Invalid_request");
  }
  i("Invalid_request");
}
const Q = {
  query: [],
  workspace: [],
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  channel: [],
  "link-hover": [],
  "macro-render": [],
  "external-model": []
}, Re = {
  query: !1,
  workspace: !1,
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  channel: !1,
  "link-hover": !1,
  "macro-render": !1,
  "external-model": !1
};
function A(e, t) {
  return typeof t != "function" && i("Invalid_request"), Q[e].push(t), Re[e] ? Promise.resolve() : l(
    (r) => r.subscribeEvent(
      e,
      (n, o) => te(n, async () => {
        const s = g(o);
        for (const a of Q[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Re[e] = !0;
    },
    (r) => {
      const n = Q[e].indexOf(t);
      throw n >= 0 && Q[e].splice(n, 1), r;
    }
  );
}
const G = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function mt(e) {
  e.length > 24576 && i("Resource_limit");
  let t = "";
  for (let r = 0; r < e.length; r += 3) {
    const n = e[r] << 16 | e[r + 1] << 8 | e[r + 2];
    t += G[n >>> 18] + G[n >>> 12 & 63] + (r + 1 < e.length ? G[n >>> 6 & 63] : "=") + (r + 2 < e.length ? G[n & 63] : "=");
  }
  return t;
}
function vt(e) {
  (e.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(e)) && i("Invalid_request");
  const t = e.endsWith("==") ? 2 : e.endsWith("=") ? 1 : 0, r = new Uint8Array(e.length / 4 * 3 - t);
  let n = 0, o = 0, s = 0;
  for (let a = 0; a < e.length - t; a++)
    n = n << 6 | G.indexOf(e[a]), o += 6, o >= 8 && (o -= 8, r[s++] = n >>> o);
  return r;
}
const N = /* @__PURE__ */ new Map();
let be;
async function we(e, t) {
  be ?? (be = A("channel", (o) => {
    typeof o.channelId != "number" && i("Invalid_request");
    const s = N.get(o.channelId);
    return (o.type === "exit" || o.type === "error") && N.delete(o.channelId), s?.(o);
  }).catch((o) => {
    throw be = void 0, o;
  })), await be;
  const r = g(await l(e));
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  const n = r.channelId;
  return (typeof n != "number" || !Number.isSafeInteger(n) || n === 0 || N.has(n)) && i("Invalid_request"), N.set(n, t), {
    async write(o) {
      N.has(n) || i("Cancelled");
      const s = typeof o != "string";
      s && !(o instanceof Uint8Array) && i("Invalid_request");
      const a = s ? mt(o) : o;
      b(a) > 32768 && i("Resource_limit"), await l((c) => c.channelWrite(n, s, a));
    },
    async close() {
      N.delete(n) && await l((o) => o.channelClose(n));
    }
  };
}
function ze(e, t) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(e) || !Array.isArray(t) || t.length > 64 || t.some((r) => typeof r != "string" || r.includes("\0"))) && i("Invalid_request"), [...t];
}
const kt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], It = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function We(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  for (const c of Object.keys(r))
    ["url", "method", "headers", "body"].includes(c) || i("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && i("Invalid_request"), b(r.url) > 2048 && i("Resource_limit");
  const o = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  kt.includes(o) || i("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && i("Invalid_request");
    const c = Object.entries(r.headers);
    c.length > 32 && i("Resource_limit");
    const u = /* @__PURE__ */ new Set();
    for (const [f, d] of c) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(f) || b(f) > 64 || typeof d != "string" || /[\u0000-\u001f\u007f]/.test(d)) && i("Invalid_request"), b(d) > 2048 && i("Resource_limit");
      const w = f.toLowerCase();
      (It.has(w) || u.has(w)) && i("Invalid_request"), u.add(w), s[f] = d;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && i("Invalid_request"), b(r.body) > 24 * 1024 && i("Resource_limit"));
  const a = { url: r.url, method: o, headers: s };
  return typeof r.body == "string" && (a.body = r.body), g(a);
}
function _t(e) {
  const t = g(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && i("Invalid_request"), k({
    status: r.status,
    headers: Ne(r.headers),
    body: r.body
  });
}
const ee = /* @__PURE__ */ new Map();
let K = null;
function qt(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || i("Invalid_request");
    const o = t[n];
    typeof o != "function" && i("Invalid_request"), n === "onResponse" ? r.onResponse = o : n === "onChunk" ? r.onChunk = o : n === "onDone" ? r.onDone = o : r.onError = o;
  }
  return r;
}
async function At(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = ee.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ne(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (ee.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (ee.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Pt() {
  if (!K) {
    const e = A(
      "network",
      (t) => At(t)
    );
    K = e, e.catch(() => {
      K === e && (K = null);
    });
  }
  return K;
}
function Ze(e, t) {
  const r = g(e), n = t === "popup" ? ["key", "title", "width", "height", "chrome"] : t === "pane" ? ["key", "title", "agentOpen"] : ["key", "title"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || r.agentOpen !== void 0 && typeof r.agentOpen != "boolean" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && i("Invalid_request"), (b(r.key) > 64 || b(r.title) > 128) && i("Resource_limit");
  const o = { key: r.key, title: r.title, kind: t };
  return typeof r.agentOpen == "boolean" && Object.assign(o, { agentOpen: r.agentOpen }), typeof r.width == "number" && (o.width = r.width), typeof r.height == "number" && (o.height = r.height), typeof r.chrome == "string" && (o.chrome = r.chrome), o;
}
async function V(e, t, r) {
  typeof t != "function" && i("Invalid_request");
  const n = Ze(e, r), o = n.key, s = C?.workspace?.operations.includes("UI.surfaceActions") ?? !1, a = s ? await Ae(async (c) => {
    (!c || typeof c != "object" || Array.isArray(c) || c.key !== o || typeof c.action != "number") && i("Invalid_request"), await S.get(o)?.pane?.actions.get(c.action)?.(c.args);
  }) : void 0;
  try {
    const c = a === void 0 ? n : { ...n, actionSlot: a };
    await l((u) => u.registerSurface(c));
  } catch (c) {
    throw a !== void 0 && ye([Promise.resolve(a)]), c;
  }
  await ge(o, t, !0, s);
}
async function jt(e, t) {
  const r = Ze(e, "pane");
  typeof t != "function" && i("Invalid_request");
  const n = C?.workspace?.operations.includes("UI.paneFactory.v2") ?? !1, o = C?.workspace?.operations.includes("UI.paneFactory.v3") ?? !1, s = /* @__PURE__ */ new Map(), a = async (u) => {
    for (const f of u)
      try {
        await f();
      } catch (d) {
        j("error", [d]);
      }
    u.clear();
  }, c = await Ae(async (u) => {
    (!u || typeof u != "object" || Array.isArray(u) || typeof u.key != "string" || !/^:[0-9]+$/.test(u.key)) && i("Invalid_request");
    const f = u.key, d = s.get(f);
    if (n && typeof u.action == "number") {
      d && S.has(f) && (o && u.action === 0 ? d.update(!0, u.args) : await S.get(f)?.pane?.actions.get(u.action)?.(u.args));
      return;
    }
    typeof u.opened != "boolean" && i("Invalid_request");
    const w = () => {
      S.delete(f), M.delete(f), n || Ke(f, /* @__PURE__ */ new Map());
    };
    if (!u.opened) {
      w(), s.delete(f), d && await a(d.handlers);
      return;
    }
    if (typeof u.visible == "boolean") {
      if (!d) return;
      if (!u.visible) {
        w(), d.update(!1);
        return;
      }
    } else d && S.has(f) && i("Invalid_request");
    const I = d?.handlers ?? /* @__PURE__ */ new Set();
    try {
      let P = d;
      if (P)
        P.update(!0);
      else {
        const he = /* @__PURE__ */ new Set();
        let L = { visible: !0, focused: !1, size: null };
        const je = t({
          id: f,
          paneId: typeof u.paneId == "string" ? u.paneId : void 0,
          onClose: (T) => {
            I.add(T);
          },
          onViewChange(T) {
            return o || i("Unsupported"), T(L), he.add(T), () => {
              he.delete(T);
            };
          }
        });
        typeof je != "function" && i("Invalid_request"), P = { build: je, handlers: I, update(T, x) {
          if (x && typeof x == "object" && !Array.isArray(x) && typeof x.focused == "boolean" && typeof x.width == "number" && typeof x.height == "number")
            L = { visible: T, focused: x.focused, size: { width: x.width, height: x.height } };
          else {
            if (T === L.visible) return;
            L = { visible: T, focused: !1, size: null };
          }
          for (const Ge of he)
            try {
              Ge(L);
            } catch (Je) {
              j("error", [Je]);
            }
        } };
      }
      await ge(f, P.build, !0, n), s.set(f, P);
    } catch (P) {
      throw d || await a(I), P;
    }
  });
  try {
    const u = { ...r, instanceSlot: c, ...n ? { instanceVersion: o ? 3 : 2 } : {} };
    await l((f) => f.registerSurface(u));
  } catch (u) {
    throw ye([Promise.resolve(c)]), u;
  }
}
function v(e, ...t) {
  const r = g([e, ...t]);
  return l((n) => n.graphSchema(r));
}
const ne = /* @__PURE__ */ new Set();
function De(e) {
  typeof e != "function" && i("Invalid_request"), (!C?.grantedCapabilities.includes("graph_read") || !C.grantedCapabilities.includes("db_query")) && i("Permission_denied"), Q.db.length || A("db", async (r) => {
    for (const n of [...ne])
      ne.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return ne.add(t), () => {
    ne.delete(t);
  };
}
let St = 0;
const oe = /* @__PURE__ */ new Set();
let ie;
async function Tt(e, t) {
  const { query: r, limit: n = 64 } = e, o = g(e.inputs ?? []);
  (!r || typeof r != "string" || !Array.isArray(o) || !Number.isInteger(n) || n < 1 || n > 128 || typeof t != "function") && i("Invalid_request"), ie || (ie = A("query", async (d) => {
    for (const w of [...oe])
      if (oe.has(w))
        try {
          await w(d.reset === !0);
        } catch (q) {
          j("error", [q]);
        }
  }).catch((d) => {
    throw ie = void 0, d;
  })), await ie;
  const s = ++St;
  let a = 0, c = !1;
  const u = async (d) => {
    const w = await l((I) => I.queryWindow([s, d ? 0 : a, n, r, o]));
    if (c || w === null) return;
    const q = w;
    await t(q), a = q.revision;
  }, f = async () => {
    c || (c = !0, oe.delete(u), await l((d) => d.queryWindow([s])));
  };
  try {
    return await u(!0), oe.add(u), f;
  } catch (d) {
    throw await f(), d;
  }
}
async function z(e, t, r = "") {
  (typeof t != "string" || !t || typeof r != "string") && i("Invalid_request"), await l((n) => n.workspace(e, t, r));
}
async function _e() {
  return await l((t) => t.workspace("snapshot", "", ""));
}
const se = /* @__PURE__ */ new Set();
let ae;
async function xt(e) {
  typeof e != "function" && i("Invalid_request"), ae || (ae = A("workspace", async () => {
    if (!se.size) return;
    const n = await _e();
    for (const o of se)
      try {
        await o(n);
      } catch (s) {
        j("error", [s]);
      }
  }).catch((n) => {
    throw ae = void 0, n;
  })), await ae;
  let t;
  const r = async (n) => {
    const o = JSON.stringify(n);
    o !== t && (await e(n), t = o);
  };
  return await r(await _e()), se.add(r), () => {
    se.delete(r);
  };
}
const U = k({
  ready: it,
  provideModel: Fe,
  get baseInfo() {
    return C || i("Invalid_request"), C;
  },
  Workspace: k({
    snapshot: _e,
    /** Delivers an initial snapshot. Dispose when the owning view closes. */
    onChanged: xt,
    activateTab: (e) => z("activateTab", e),
    closeTab: (e) => z("closeTab", e),
    moveTab: (e, t) => z("moveTab", e, t),
    newTab: (e) => z("newTab", e),
    focusPane: (e) => z("focusPane", e),
    closePane: (e) => z("closePane", e),
    split: (e) => z("split", e),
    addSidebarWidget(e, t) {
      return O(V({ key: e, title: e }, t, "sidebar-widget"));
    },
    /** Supply ordered built-in sections or replace the entire sidebar content
     * with a reactive view. The host keeps the window controls and resize handle. */
    registerSidebar(e, t) {
      return typeof t == "function" ? O(V({ key: e, title: e }, t, "sidebar")) : l((r) => r.registerWorkspaceProvider("sidebar", E(e), () => t));
    },
    /** Add a short label to each visible tab. The host handles focus, drag and close. */
    registerTabBadge(e, t) {
      return typeof t != "function" && i("Invalid_request"), l((r) => r.registerWorkspaceProvider(
        "workspace.tab",
        E(e),
        ({ input: n }) => ({ badge: t(n) })
      ));
    },
    registerLayout(e, t) {
      return (!t || typeof t.tabs != "function" || typeof t.arrange != "function" || typeof t.canvas != "function") && i("Invalid_request"), l((r) => r.registerWorkspaceProvider("layout", E(e), (n) => {
        switch (n.method) {
          case "tabs":
            return t.tabs(n.input);
          case "arrange":
            return t.arrange(n.input);
          case "canvas":
            return t.canvas(n.input);
        }
      }));
    }
  }),
  Flashcards: k({
    addReviewWidget(e, t) {
      return O(V({ key: e, title: e }, t, "review-widget"));
    },
    /** Reorder the native controls without access to the card or its schedule. */
    registerAnswerFooter(e, t) {
      return typeof t != "function" && i("Invalid_request"), l((r) => r.registerWorkspaceProvider(
        "flashcards.answer.footer",
        E(e),
        ({ input: n }) => t(n)
      ));
    }
  }),
  Editor: k({
    getAllTags: () => v("getAllTags"),
    getAllProperties: () => v("getAllProperties"),
    getTagsByName: (e) => v("getTagsByName", e),
    getTag: (e) => v("getTag", y(e)),
    getTagObjects: (e) => v("getTagObjects", y(e)),
    getProperty: (e) => v("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return v("createTag", e, n);
      const o = g(r);
      Array.isArray(o) || i("Invalid_request"), o.length > 32 && i("Resource_limit");
      for (const s of o)
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Z(s.name);
      return v("createTagWithProperties", e, n, o);
    },
    upsertProperty(e, t = {}, r = {}) {
      return v("upsertProperty", e, t, r);
    },
    removeProperty: (e) => v("removeProperty", e),
    addBlockTag(e, t) {
      return v("addBlockTag", y(e), y(t));
    },
    removeBlockTag(e, t) {
      return v("removeBlockTag", y(e), y(t));
    },
    addTagProperty(e, t) {
      return v("addTagProperty", y(e), y(t));
    },
    removeTagProperty(e, t) {
      return v("removeTagProperty", y(e), y(t));
    },
    addTagExtends(e, t) {
      return v("addTagExtends", y(e), y(t));
    },
    removeTagExtends(e, t) {
      return v("removeTagExtends", y(e), y(t));
    },
    setPropertyNodeTags(e, t) {
      return v("setPropertyNodeTags", y(e), t);
    },
    addPropertyValueChoices(e, t) {
      return v("addPropertyValueChoices", y(e), t.map(y));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return A("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && i("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await l((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = y(e), o = tt(t), s = et(r);
      return l((a) => a.insertBatchBlock(n, o, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = y(e), o = B(t), s = Oe(r);
      return l(
        (a) => a.insertPageBlock(n, o, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = y(e), o = B(t), s = Oe(r);
      return l(
        (a) => a.insertPageBlock(n, o, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = y(e), n = J(t, !0);
      return l((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = y(e), n = J(t);
      return l((o) => o.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = y(e), o = B(t), s = g(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      const { properties: a = {}, ...c } = s, u = J(a), f = pe(c);
      return l(
        (d) => d.createBlockWithProperties(n, o, f, u)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = y(e), n = Ye(t);
      return l((o) => o.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = y(e);
      return l((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return l((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && i("Unsupported"), l((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = y(e);
      return l((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = y(e);
      return l((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = y(e);
      return l((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = y(e), o = y(t), s = g(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, c]) => !["before", "children"].includes(a) || typeof c != "boolean"
      ) || s.before && s.children) && i("Invalid_request"), l((a) => a.moveBlock(n, o, s));
    },
    createPage(e, t, r = {}) {
      const n = B(e), o = g(r);
      if (n.trim() || i("Invalid_request"), t !== void 0) {
        const s = g(t);
        (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [s, a] of Object.entries(o))
        s === "customUUID" ? (typeof a != "string" && i("Invalid_request"), pe({ customUUID: a })) : s === "redirect" ? a !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(s) ? i("Unsupported") : i("Invalid_request");
      return l((s) => s.createPage(n, o));
    },
    renamePage(e, t) {
      const r = y(e), n = B(t);
      return n.trim() || i("Invalid_request"), l((o) => o.renamePage(r, n));
    },
    deletePage(e) {
      const t = y(e);
      return l((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = y(e);
      return l((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = y(e);
      return l((r) => r.getSiblingBlock("next", t));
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
      const r = xe(t), n = y(e);
      return l(
        (o) => r ? o.getBlockTree(n) : o.getBlock(n)
      );
    },
    getPage(e, t) {
      xe(t) && i("Unsupported");
      const r = y(e);
      return l((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = y(e);
      return l((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = y(e), o = B(t), s = pe(r);
      return l((a) => a.insertBlock(n, o, s));
    },
    updateBlock(e, t, r = {}) {
      const n = y(e), o = B(t), s = g(r);
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request");
      for (const c of Object.keys(s))
        c === "schema" && i("Unsupported"), c !== "properties" && i("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length > 32 && i("Resource_limit");
      for (const [c, u] of Object.entries(a))
        Z(c), u !== null && !["string", "number", "boolean"].includes(typeof u) && i("Unsupported");
      return l(
        (c) => c.updateBlock(
          n,
          o,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const o = y(e), s = Z(t), a = g(r);
      if (a === null && i("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const c = g(n ?? {});
        for (const [u, f] of Object.entries(c))
          (!["reset", "entityId"].includes(u) || typeof f != "boolean") && i("Invalid_request");
        return v(
          "assignProperty",
          o,
          s,
          Array.isArray(a) ? a : [a],
          c.reset ?? !1,
          c.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported"), rt(n, ["reset", "entityId"], !0), l((c) => c.upsertBlockProperty(o, s, a));
    },
    removeBlockProperty(e, t) {
      const r = y(e), n = Z(t);
      return l((o) => o.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = y(e);
      return l((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return re("block-context-menu", e, t);
    }
  }),
  DB: k({
    watchQuery: Tt,
    onChanged: De,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), De(({ blocks: r, txData: n, txMeta: o }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, o);
      });
    },
    q: Ce,
    datascriptQuery: Ce,
    querySimple: ft
  }),
  state: ht,
  ui: m,
  useSettingsSchema(e) {
    if (!D) return Promise.reject(new _("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && i("Invalid_request");
    const t = e.map((r) => {
      const n = g(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && i("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && i("Invalid_request"), n;
    });
    return l((r) => r.useSettingsSchema(t));
  },
  Settings: k({
    async all() {
      const e = await l((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && i("Invalid_request"), e;
    },
    async get(e) {
      const t = await l((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request");
      const r = g(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && i("Unsupported"), l((n) => n.updateSetting(e, r));
    }
  }),
  Process: k({
    async exec(e, t) {
      const r = ze(e, t), n = g(await l((o) => o.processExec(e, r)));
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.stdout != "string" || typeof n.stderr != "string" || typeof n.code != "number" || !Number.isInteger(n.code)) && i("Invalid_request"), { stdout: n.stdout, stderr: n.stderr, code: n.code };
    },
    async spawn(e, t, r = {}) {
      const n = ze(e, t), { onStdout: o, onStderr: s, onExit: a, onError: c } = r, u = await we((f) => f.processSpawn(e, n), (f) => {
        if (f.type === "stdout" && typeof f.data == "string") return o?.(f.data);
        if (f.type === "stderr" && typeof f.data == "string") return s?.(f.data);
        if (f.type === "exit" && typeof f.code == "number") return a?.(f.code);
        if (f.type === "error") return c?.(new _("Runtime_failure"));
      });
      return k({ write: (f) => u.write(f), close: u.close });
    }
  }),
  Network: k({
    async connectWebSocket(e, t) {
      (typeof e != "string" || typeof t?.onMessage != "function") && i("Invalid_request");
      const { onOpen: r, onMessage: n, onClose: o, onError: s } = t, a = await we((c) => c.socketConnect(e), (c) => {
        if (c.type === "open") return r?.();
        if (c.type === "text" && typeof c.data == "string") return n(c.data);
        if (c.type === "binary" && typeof c.data == "string") return n(vt(c.data));
        if (c.type === "exit") return o?.();
        if (c.type === "error") return s?.(new _("Runtime_failure"));
      });
      return k({ send: a.write, close: a.close });
    },
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = We(e);
      return _t(await l((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = We(e), n = qt(t);
      await Pt();
      const o = g(await l((a) => a.networkFetchStream(r)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const s = o.streamId;
      return ee.set(s, n), k({
        streamId: s,
        async cancel() {
          ee.delete(s), await l((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: k({
    /** Register before publishing a column with this key. Requires editor-command. */
    registerLayout(e, t) {
      return (!t || typeof t.widths != "function" || typeof t.layout != "function") && i("Invalid_request"), l((r) => r.registerWorkspaceProvider("ui.layout", E(e), (n) => n.method === "widths" ? t.widths(n.input) : t.layout(n.input)));
    },
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && i("Invalid_request"), await l((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && i("Invalid_request");
      const o = await l((a) => a.showToast(e, n)), s = g(o);
      return typeof s.key == "string" ? s.key : "";
    },
    async setTree(e, t) {
      const r = E(e), n = S.get(r);
      await ge(r, () => t, !1, !!n?.pane);
    },
    /* a popup surface floats anchored below the toolbar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    popup(e, t) {
      return O(V(e, t, "popup"));
    },
    /** Add a searchable, restorable destination to the workspace. All
     * openings of this surface share its reactive state. */
    pane(e, t) {
      return O(V(e, t, "pane"));
    },
    /** Create state once per opening. Switching tabs does not close the pane. */
    paneFactory(e, t) {
      return O(jt(e, t));
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && i("Invalid_request"), await l((r) => r.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && i("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof t[r] != "number" || !Number.isFinite(t[r])) && i("Invalid_request");
        (t.width < 0 || t.height < 0) && i("Invalid_request");
      }
      await l((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = E(e);
      (typeof t != "string" || t.length === 0 || b(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = E(e);
      (typeof t != "string" || t.length === 0 || b(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return A("key", e);
    }
  }),
  App: k({
    async onInterval(e, t) {
      return (!Number.isInteger(e) || e < 500 || e > 6e4 || typeof t != "function") && i("Invalid_request"), (await we((n) => n.channelTimer(e), (n) => {
        if (n.type === "tick") return t();
      })).close;
    },
    navigate(e) {
      return l((t) => t.navigate(wt(e)));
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
      return re("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return re("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return re("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return A("settings", e);
    },
    onThemeModeChanged(e) {
      return A("theme", e);
    },
    onGraphChanged(e) {
      return A("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return A("link-hover", e);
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
  Commands: k({
    registerEditorCommand(e, t) {
      if (!D) return Promise.reject(new _("Unsupported"));
      typeof t != "function" && i("Invalid_request");
      const r = g(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((o) => {
        const s = o.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && i("Invalid_request"), (b(r.key) > 64 || b(r.label) > 128) && i("Resource_limit");
      const n = { key: r.key, label: r.label };
      return l(
        (o) => o.registerEditorCommand(
          n,
          (s) => te(s, async () => {
            const a = await t();
            return g(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: U });
Object.defineProperty(globalThis, "console", {
  value: k({
    log: (...e) => j("info", e),
    info: (...e) => j("info", e),
    warn: (...e) => j("warn", e),
    error: (...e) => j("error", e),
    debug: (...e) => j("debug", e)
  })
});
async function Qe() {
  for (; ; ) {
    for (; $.size; ) await Promise.allSettled([...$]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), $.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function te(e, t) {
  F && i("Invalid_request"), F = e;
  try {
    const r = await t();
    return Pe(), await Qe(), r;
  } finally {
    try {
      for (; X.length; ) {
        const r = X.shift();
        await l((n) => n.log(r.level, r.text));
      }
      if (H) {
        const r = H;
        H = 0, await l(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      X.length = 0, ve = 0, H = 0, F = null;
    }
  }
}
async function Bt(e) {
  if (D && i("Invalid_request"), le) return [];
  D = !0;
  try {
    return await te(e, async () => {
      C = nt(await l((r) => r.getPluginInfo())), le = !0;
      const t = [];
      for (const r of me.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(C);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), Y.size && await He(), await Qe(), [];
    });
  } catch (t) {
    for (const r of me.splice(0))
      r.reject(t);
    throw t;
  } finally {
    D = !1;
  }
}
const W = 12, Ot = 212;
function Me(e, t) {
  return Math.max(1, Math.min(t, 4, Math.floor((e + W) / (Ot + W))));
}
const Ct = {
  widths({ width: e, count: t }) {
    const r = Me(e, t);
    return Array(t).fill((e - (r - 1) * W) / r);
  },
  layout({ width: e, sizes: t }) {
    const r = Array(Me(e, t.length)).fill(0), n = t.map((o) => {
      const s = r.indexOf(Math.min(...r)), a = s * (o.width + W), c = r[s];
      return r[s] = c + o.height + W, { x: a, y: c, ...o };
    });
    return { height: n.length ? Math.max(...r) - W : 0, frames: n };
  }
}, Et = [
  ["06:10", "Low tide", "The steps below the old ferry landing are green again. Two herons are working the shallows, one at each end of the jetty."],
  ["06:45", "First crossing", "Four bikes and a violin case on the first boat."],
  ["07:20", "East pier", "The wind has turned. The flags on the customs house point inland."],
  ["08:05", "Chandlery", "A row of brass bells by the door."],
  ["09:15", "Chart room", "The charts still show a sandbar where the channel runs today. A pencil line marks a route around it, drawn by someone who knew when to wait."],
  ["10:30", "Breakwater", "Counted thirteen cormorants before the rain came in."],
  ["11:40", "Signal hill", "From here the two lighthouses line up perfectly. The keeper used to call this the narrow gate."],
  ["12:10", "Market", "Last basket of plums."],
  ["13:50", "Dry dock", "Fresh blue paint along the waterline. A pair of work gloves hangs from the rail, fingers pointing out to sea."],
  ["14:25", "Salt marsh", "A boardwalk disappears into tall reeds."],
  ["15:45", "Fog bank", "The far shore has vanished. Every few minutes a horn gives the harbour back its shape."],
  ["17:00", "Homeward", "Caught the last boat with a minute to spare."]
];
U.ready(async () => {
  const e = U.baseInfo.workspace?.operations.includes("UI.registerLayout");
  e && await U.UI.registerLayout("shortest", Ct);
  const t = U.state(!1), r = U.state(!1);
  await U.UI.pane({ key: "notes", title: "Waterfall" }, () => m.scroll(m.column({ padding: 16, gap: 16 }, [
    m.text({ content: "Harbour field notes", size: 24, weight: 700 }),
    m.row({ gap: 8, flexWrap: !0 }, [
      e ? m.button({
        label: t.value ? "Use waterfall" : "Use single column",
        variant: "outline",
        onPress: () => {
          t.value = !t.value;
        }
      }) : m.text("This host supports single-column notes only."),
      m.button({
        label: r.value ? "Shorten first note" : "Expand first note",
        variant: "outline",
        onPress: () => {
          r.value = !r.value;
        }
      })
    ]),
    m.column(
      { gap: W, ...e && !t.value ? { layout: "shortest" } : {} },
      Et.map(([n, o, s], a) => m.column({ gap: 7, padding: 16, background: "card", borderColor: "border", borderWidth: 1, cornerRadius: 12 }, [
        m.text({ content: n, mono: !0, size: 12, color: "muted-foreground" }),
        m.text({ content: o, size: 17, weight: 600 }),
        m.text({ content: a === 0 && r.value ? s + " At the foot of the steps a tide gauge is almost bare. By noon the water will reach the brass ring where the pilot ties up." : s, size: 14, lineHeight: 20 })
      ]))
    )
  ])));
});
export {
  Bt as run
};
