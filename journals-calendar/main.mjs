const tt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "assets",
  "network",
  "local_services"
], nt = [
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
class x extends Error {
  constructor(t, n) {
    super(n ? t + ": " + n : t), this.code = t, this.name = "PluginError";
  }
}
const St = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function i(e) {
  throw new x(e);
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
    const u = Array.isArray(s), d = Object.getPrototypeOf(s);
    (u ? d !== Array.prototype : d !== Object.prototype && d !== null) && i("Invalid_request"), r.add(s);
    try {
      const y = Object.getOwnPropertyDescriptors(s);
      if (Reflect.ownKeys(y).some((I) => typeof I != "string") && i("Invalid_request"), u)
        return s.length > 4096 && i("Resource_limit"), Object.keys(y).length !== s.length + 1 && i("Invalid_request"), Array.from({ length: s.length }, (I, _) => {
          const S = y[String(_)];
          return (!S || !("value" in S)) && i("Invalid_request"), a(S.value, c + 1);
        });
      const m = /* @__PURE__ */ Object.create(null);
      for (const I of Object.keys(y)) {
        const _ = y[I];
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
function rt(e) {
  if (e === void 0) return !1;
  const t = p(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && i("Invalid_request"), t.includeChildren === !0;
}
function Tt(e) {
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
function pt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Ee(e) {
  const t = p(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && i("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && i("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && i("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && i("Invalid_request"), t;
}
function de(e, t = !1) {
  const n = p(e);
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && i("Resource_limit");
  for (const [o, a] of r)
    le(o), a === null ? t || i("Invalid_request") : typeof a != "string" && typeof a != "number" && typeof a != "boolean" && i("Unsupported");
  return Object.fromEntries(r);
}
function Ot(e) {
  const t = p(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && i("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && i("Invalid_request"), n === "keepUUID" && r && i("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Dt(e) {
  const t = p(e);
  let n = 0, r = 0;
  const o = (a) => {
    ++n > 32 && i("Resource_limit"), (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request");
    for (const c of Object.keys(a))
      (c === "uuid" || c === "customUUID") && i("Unsupported"), ["content", "properties", "children"].includes(c) || i("Invalid_request");
    typeof a.content != "string" && i("Invalid_request");
    const s = de(
      "properties" in a ? a.properties : {}
    );
    return r += Object.keys(s).length, r > 32 && i("Resource_limit"), "children" in a && !Array.isArray(a.children) && i("Invalid_request"), {
      content: V(a.content),
      properties: s,
      children: Array.isArray(a.children) ? a.children.map(o) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(o);
}
function ot(e) {
  const t = p(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && i("Invalid_request"), de("properties" in t ? t.properties : {});
}
function le(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && i("Invalid_request"), q(e) > 64 && i("Resource_limit"), e;
}
function V(e) {
  return typeof e != "string" && i("Invalid_request"), p(e);
}
function Ct(e, t, n = !1) {
  if (e === void 0) return;
  const r = p(e);
  (!r || typeof r != "object" || Array.isArray(r)) && i("Invalid_request");
  for (const [o, a] of Object.entries(r))
    t.includes(o) || i("Invalid_request"), n && typeof a != "boolean" && i("Invalid_request"), (!n || a !== !1) && i("Unsupported");
}
function xt(e) {
  const t = e.grantedCapabilities;
  Array.isArray(t) || i("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > tt.length || t.some((r) => !tt.includes(r)) || new Set(t).size !== t.length) && i("Invalid_request");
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
let ae = null, $ = null, Pe = !1, ee = !1;
const se = /* @__PURE__ */ new Set(), Ne = [], ye = [];
let We = 0;
function W(e) {
  return se.add(e), Promise.prototype.then.call(
    e,
    () => se.delete(e),
    () => se.delete(e)
  ), e;
}
class Et extends Promise {
  then(t, n) {
    return W(super.then(t, n));
  }
}
function l(e) {
  if (!ae) return Promise.reject(new x("Invalid_request"));
  const t = e(ae).catch((n) => {
    throw typeof n == "string" && St.has(n) ? new x(n) : n;
  });
  return W(t);
}
const ge = /* @__PURE__ */ new Map();
function bt() {
  return K("external-model", ({ key: e, payload: t }) => {
    if (typeof e == "string" && (typeof t == "string" || t === null))
      return ge.get(e)?.(t);
  });
}
function wt(e) {
  const t = !ge.size;
  for (const [n, r] of Object.entries(e))
    typeof r == "function" && ge.set(n, r);
  return t && ge.size && Pe && !ee && bt(), w;
}
function Bt(e, t) {
  if (typeof e == "function") t = e;
  else if (e && typeof e == "object")
    wt(e);
  else if (e !== void 0)
    return Promise.reject(new x("Unsupported"));
  return t !== void 0 && typeof t != "function" ? Promise.reject(new x("Unsupported")) : Pe ? t === void 0 ? Promise.resolve() : Promise.reject(new x("Unsupported")) : new Et(
    (n, r) => Ne.push({ callback: t, resolve: n, reject: r })
  );
}
const Mt = 32, Rt = 8192, Ut = 2048;
let ie = 0;
function zt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(p(e));
  } catch (t) {
    if (t instanceof x) return `<${t.code}>`;
    throw t;
  }
}
function Nt(e, t) {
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
  if (ye.length >= Mt) {
    ie++;
    return;
  }
  const n = Nt(
    t.map(zt).join(" "),
    Ut
  ), r = q(n);
  if (We + r > Rt) {
    ie++;
    return;
  }
  We += r, ye.push({ level: e, text: n });
}
function it(e, ...t) {
  (typeof e != "string" || !e.length) && i("Invalid_request");
  const n = p({ query: e, inputs: t });
  return l(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function Wt(e) {
  const t = p(e);
  (!t || typeof t.text != "string" || !t.text.length) && i("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && i("Unsupported");
  return l((n) => n.querySimple(t));
}
const He = /* @__PURE__ */ new Map(), je = /* @__PURE__ */ new Map(), Ae = /* @__PURE__ */ new Map();
function vt(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function Le(e) {
  return l(
    (t) => t.allocateCallback(
      (n, r) => be(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && i("Invalid_request"), t.slot));
}
function Kt(e, t, n) {
  const r = vt(e);
  n.set(r, t);
  let o = je.get(r);
  return o || (o = Le((a) => {
    const s = He.get(r);
    if (s) return s(a);
  }), je.set(r, o)), o;
}
function mt(e) {
  He.delete(e);
  const t = je.get(e);
  return t ? (je.delete(e), t) : null;
}
function Oe(e) {
  e.length !== 0 && Promise.all(e).then((t) => l((n) => n.releaseCallbacks(t))).catch(
    (t) => B("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function $t(e, t) {
  const n = Ae.get(e), r = [];
  for (const o of t.keys())
    if (!n || !n.has(o)) {
      const a = mt(o);
      a && r.push(a);
    }
  Oe(r);
}
function kt(e, t) {
  const n = [];
  for (const r of [...Ae.get(e) ?? []])
    if (!t.has(r)) {
      const o = mt(r);
      o && n.push(o);
    }
  for (const [r, o] of t) He.set(r, o);
  t.size === 0 ? Ae.delete(e) : Ae.set(e, new Set(t.keys())), Oe(n);
}
let at = 0;
async function qe(e, t, n, r, o) {
  if (t > 64 && i("Resource_limit"), e !== null && typeof e == "object" && J.has(e))
    return o.add(e), qe(e.value, t, n, r, o);
  if (typeof e == "function") {
    if ("actions" in r) {
      if (r.actions.size >= 1024)
        throw new RangeError("A pane can have at most 1024 actions. Render fewer rows at once.");
      const a = vt(n);
      if (r.fields.has(a)) throw new RangeError("Duplicate button actionKey in one surface.");
      const s = M.get(n[0])?.pane?.fields.get(a) ?? ++at;
      return r.fields.set(a, s), r.actions.set(s, e), { slot: s };
    }
    return { slot: await Kt(n, e, r) };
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
      a.push(await qe(e[s], t + 1, [...n, String(s)], r, o));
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
      let d = [...n, c];
      if (c === "onPress") {
        const y = e.actionKey;
        d = typeof y == "string" ? [n[0], "button", y] : [n[0], "press", String(++at)];
      }
      s[c] = await qe(u, t + 1, d, r, o);
    }
    return s;
  }
  i("Invalid_request");
}
const M = /* @__PURE__ */ new Map(), te = /* @__PURE__ */ new Set();
let Ke, Se = 0;
const J = /* @__PURE__ */ new WeakMap();
let $e = !1;
function Ye() {
  !ae || $e || !te.size || ($e = !0, W(Promise.resolve().then(Ft)));
}
async function De(e, t, n = !1, r = !1) {
  const o = r ? { actions: /* @__PURE__ */ new Map(), fields: /* @__PURE__ */ new Map() } : /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), s = Se;
  try {
    let c;
    Ke = a;
    try {
      c = t();
    } finally {
      Ke = void 0;
    }
    const u = typeof c?.then == "function", d = await qe(await c, 0, [e], o, a);
    if (await l((y) => y.setUiTree(e, d)), !("actions" in o)) kt(e, o);
    else if (!n) {
      const y = M.get(e);
      y && (y.pane = o);
    }
    if (n) {
      const y = "actions" in o ? o : void 0;
      M.set(e, { build: t, reads: u ? null : a, pane: y }), Se !== s && (u || [...a].some((m) => J.get(m) > s)) && (te.add(e), Ye());
    }
  } catch (c) {
    if (!("actions" in o)) $t(e, o);
    else if (c instanceof x && c.code === "Resource_limit")
      throw new RangeError("Pane tree exceeds the size or depth limit.");
    throw c;
  }
}
async function Ft() {
  for (; te.size; ) {
    const e = te.values().next().value;
    te.delete(e);
    const t = M.get(e);
    try {
      await De(e, t.build, !0, !!t.pane);
    } catch (n) {
      t.reads = null, B("error", [n instanceof Error ? n : String(n)]);
    }
  }
  $e = !1;
}
function Ht(e) {
  let t = e;
  const n = {
    get value() {
      return Ke?.add(n), t;
    },
    set value(r) {
      if (!Object.is(r, t)) {
        t = r, J.set(n, ++Se);
        for (const [o, a] of M)
          (!a.reads || a.reads.has(n)) && te.add(o);
        Ye();
      }
    }
  };
  return J.set(n, Se), n;
}
function N(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && i("Invalid_request"), q(e) > 64 && i("Resource_limit"), e;
}
function k(e, t) {
  for (const n of Object.keys(e))
    if (!t.includes(n))
      throw new x("Invalid_request", "Unknown UI prop " + n + ". Expected " + t.join(", "));
}
function b(e, t) {
  return Object.freeze({ type: e, ...t });
}
const It = [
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
], Lt = [...It, "flexWrap"], Yt = [...It, "layout"];
function st(e, t, n) {
  if (Array.isArray(t)) return b(e, { children: t });
  if (k(t, e === "row" ? Lt : Yt), t.flexWrap !== void 0 && typeof t.flexWrap != "boolean" && !J.has(t.flexWrap))
    throw new TypeError("row.flexWrap must be a boolean");
  for (const r of ["width", "maxWidth", "height"]) {
    const o = t[r];
    if (!(o === void 0 || typeof o == "object" && J.has(o)) && (typeof o != "number" || !Number.isInteger(o) || o < 1 || o > 4096))
      throw new TypeError(e + "." + r + " must be an integer from 1 to 4096. Omit it to fit the parent.");
  }
  return b(e, { ...t, children: n ?? t.children });
}
function ct(e, t) {
  if (k(t, e === "tab-list" ? ["items", "onSelect", "selected", "heading", "headingActions", "emptyLabel", "onClose", "onReorder"] : ["items", "onSelect"]), !Array.isArray(t.items)) throw new TypeError(e + ".items must be an array");
  if (t.items.length > 512) throw new x("Resource_limit", e + " accepts at most 512 items");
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
  const r = /* @__PURE__ */ new Set(), o = t.items.map((u, d) => {
    const y = e + ".items[" + d + "]";
    if (!u || typeof u.id != "string" || !u.id || q(u.id) > 256 || r.has(u.id))
      throw new TypeError(y + ".id must be a unique nonempty string of at most 256 bytes");
    const { id: m, label: I, icon: _ } = u;
    if (typeof I != "string" || !I) throw new TypeError(y + ".label must be a nonempty string");
    if (_ !== void 0 && (typeof _ != "string" || !/^[a-z0-9-]{1,64}$/.test(_)))
      throw new TypeError(y + ".icon must be a lowercase app icon name such as book-2");
    return r.add(m), { id: m, label: I, icon: _ };
  }), { onSelect: a, onClose: s, onReorder: c } = t;
  return b(e, {
    ...t,
    items: o,
    onSelect: ({ id: u }) => a(u),
    onClose: s && (({ id: u }) => s(u)),
    onReorder: c && (({ id: u, targetId: d }) => c(u, d))
  });
}
const f = j({
  /** Use for a flashcard question and answer, or details of a selected result.
   * A single action is emphasized. Multiple actions share a two-column grid. */
  actionCard(e) {
    k(e, ["title", "body", "actions"]);
    const { title: t, body: n, actions: r = [] } = e;
    if (typeof t != "string" || !t) throw new TypeError("actionCard.title must be a nonempty string");
    if (n !== void 0 && typeof n != "string") throw new TypeError("actionCard.body must be a string");
    if (!Array.isArray(r)) throw new TypeError("actionCard.actions must be an array");
    const o = [f.text({ content: t, weight: 600 })];
    if (n && o.push(f.text(n)), r.length) {
      const a = r.map(({ label: s, variant: c, onPress: u }, d) => {
        if (typeof s != "string" || !s || typeof u != "function")
          throw new TypeError("actionCard.actions[" + d + "] requires a label and an onPress function");
        return f.button({ label: s, onPress: u, variant: c ?? (r.length === 1 ? "accent" : "default") });
      });
      o.push(a.length === 1 ? a[0] : f.grid({ columns: 2, gap: 6 }, a));
    }
    return f.column({ gap: 12, padding: 8 }, o);
  },
  shortcutDock(e) {
    return ct("shortcut-dock", e);
  },
  /** Use for vertical tabs or selectable search results. Supply emptyLabel for no matches. */
  tabList(e) {
    return ct("tab-list", e);
  },
  /** Root for registerSidebar views. Handles spacing and scrolling, including long results. */
  sidebar(e) {
    if (k(e, ["search", "shortcuts", "content"]), !e.content) throw new TypeError("sidebar.content requires a UI node");
    const t = [e.search, e.shortcuts, e.content].filter((n) => n !== void 0);
    return f.scroll(f.column({ paddingHorizontal: 12, paddingVertical: 10, gap: 12 }, t));
  },
  text(e) {
    return typeof e == "string" ? b("text", { content: e }) : (k(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), b("text", e));
  },
  button(e) {
    if (k(e, ["label", "onPress", "onNavigate", "actionKey", "variant", "icon", "children"]), e.onNavigate !== void 0 && typeof e.onNavigate != "function" && i("Invalid_request"), e.actionKey !== void 0 && (typeof e.actionKey != "string" || !e.actionKey || q(e.actionKey) > 256) && i("Invalid_request"), typeof e.onPress != "function" && i("Invalid_request"), typeof e.variant == "string" && !nt.includes(e.variant))
      throw new x("Invalid_request", "button.variant must be one of " + nt.join(", "));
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
    return st("column", e, t);
  },
  row(e, t) {
    return st("row", e, t);
  },
  grid(e, t) {
    if (Array.isArray(e)) return b("grid", { columns: 1, children: e });
    k(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && J.has(n)) && i("Invalid_request"), b("grid", { ...e, children: t ?? e.children });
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
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && J.has(t)) && i("Invalid_request"), b("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
function ve(e, t, n) {
  if (!ee) return Promise.reject(new x("Unsupported"));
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
      (s, c) => be(s, async () => (await n(c), []))
    )
  );
}
function Vt(e) {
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
const he = /* @__PURE__ */ new Map();
function K(e, t) {
  typeof t != "function" && i("Invalid_request");
  const n = he.get(e);
  if (n)
    return n.handlers.push(t), n.ready;
  const r = [t], o = l(
    (a) => a.subscribeEvent(
      e,
      (s, c) => be(s, async () => {
        const u = p(c);
        for (const d of r) await d(u);
        return [];
      })
    )
  ).catch((a) => {
    throw he.delete(e), a;
  });
  return he.set(e, { ready: o, handlers: r }), o;
}
function Ce(e, t) {
  return he.get(e)?.ready ?? K(e, t);
}
const fe = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function Jt(e) {
  e.length > 24576 && i("Resource_limit");
  let t = "";
  for (let n = 0; n < e.length; n += 3) {
    const r = e[n] << 16 | e[n + 1] << 8 | e[n + 2];
    t += fe[r >>> 18] + fe[r >>> 12 & 63] + (n + 1 < e.length ? fe[r >>> 6 & 63] : "=") + (n + 2 < e.length ? fe[r & 63] : "=");
  }
  return t;
}
function Gt(e) {
  (e.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(e)) && i("Invalid_request");
  const t = e.endsWith("==") ? 2 : e.endsWith("=") ? 1 : 0, n = new Uint8Array(e.length / 4 * 3 - t);
  let r = 0, o = 0, a = 0;
  for (let s = 0; s < e.length - t; s++)
    r = r << 6 | fe.indexOf(e[s]), o += 6, o >= 8 && (o -= 8, n[a++] = r >>> o);
  return n;
}
const re = /* @__PURE__ */ new Map();
async function Be(e, t) {
  await Ce("channel", (o) => {
    typeof o.channelId != "number" && i("Invalid_request");
    const a = re.get(o.channelId);
    return (o.type === "exit" || o.type === "error") && re.delete(o.channelId), a?.(o);
  });
  const n = p(await l(e));
  (!n || typeof n != "object" || Array.isArray(n)) && i("Invalid_request");
  const r = n.channelId;
  return (typeof r != "number" || !Number.isSafeInteger(r) || r === 0 || re.has(r)) && i("Invalid_request"), re.set(r, t), {
    async write(o) {
      re.has(r) || i("Cancelled");
      const a = typeof o != "string";
      a && !(o instanceof Uint8Array) && i("Invalid_request");
      const s = a ? Jt(o) : o;
      q(s) > 32768 && i("Resource_limit"), await l((c) => c.channelWrite(r, a, s));
    },
    async close() {
      re.delete(r) && await l((o) => o.channelClose(r));
    }
  };
}
function Me(e, t) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(e) || !Array.isArray(t) || t.length > 64 || t.some((n) => typeof n != "string" || n.includes("\0"))) && i("Invalid_request"), [...t];
}
const Zt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Qt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function ut(e) {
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
    for (const [d, y] of c) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(d) || q(d) > 64 || typeof y != "string" || /[\u0000-\u001f\u007f]/.test(y)) && i("Invalid_request"), q(y) > 2048 && i("Resource_limit");
      const m = d.toLowerCase();
      (Qt.has(m) || u.has(m)) && i("Invalid_request"), u.add(m), a[d] = y;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && i("Invalid_request"), q(n.body) > 24 * 1024 && i("Resource_limit"));
  const s = { url: n.url, method: o, headers: a };
  return typeof n.body == "string" && (s.body = n.body), p(s);
}
function Xt(e) {
  const t = p(e);
  (!t || typeof t != "object" || Array.isArray(t)) && i("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && i("Invalid_request"), j({
    status: n.status,
    headers: pt(n.headers),
    body: n.body
  });
}
const pe = /* @__PURE__ */ new Map();
function en(e) {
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
async function tn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = pe.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: pt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (pe.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (pe.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function _t(e, t) {
  const n = p(e), r = t === "popup" ? ["key", "title", "width", "height", "chrome"] : t === "pane" ? ["key", "title", "agentOpen"] : ["key", "title"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((a) => !r.includes(a)) || typeof n.key != "string" || typeof n.title != "string" || n.agentOpen !== void 0 && typeof n.agentOpen != "boolean" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && i("Invalid_request"), (q(n.key) > 64 || q(n.title) > 128) && i("Resource_limit");
  const o = { key: n.key, title: n.title, kind: t };
  return typeof n.agentOpen == "boolean" && Object.assign(o, { agentOpen: n.agentOpen }), typeof n.width == "number" && (o.width = n.width), typeof n.height == "number" && (o.height = n.height), typeof n.chrome == "string" && (o.chrome = n.chrome), o;
}
async function ue(e, t, n) {
  typeof t != "function" && i("Invalid_request");
  const r = _t(e, n), o = r.key, a = $?.workspace?.operations.includes("UI.surfaceActions") ?? !1, s = a ? await Le(async (c) => {
    (!c || typeof c != "object" || Array.isArray(c) || c.key !== o || typeof c.action != "number") && i("Invalid_request"), await M.get(o)?.pane?.actions.get(c.action)?.(c.args);
  }) : void 0;
  try {
    const c = s === void 0 ? r : { ...r, actionSlot: s };
    await l((u) => u.registerSurface(c));
  } catch (c) {
    throw s !== void 0 && Oe([Promise.resolve(s)]), c;
  }
  await De(o, t, !0, a);
}
async function nn(e, t) {
  const n = _t(e, "pane");
  typeof t != "function" && i("Invalid_request");
  const r = $?.workspace?.operations.includes("UI.paneFactory.v2") ?? !1, o = $?.workspace?.operations.includes("UI.paneFactory.v3") ?? !1, a = /* @__PURE__ */ new Map(), s = async (u) => {
    for (const d of u)
      try {
        await d();
      } catch (y) {
        B("error", [y]);
      }
    u.clear();
  }, c = await Le(async (u) => {
    (!u || typeof u != "object" || Array.isArray(u) || typeof u.key != "string" || !/^:[0-9]+$/.test(u.key)) && i("Invalid_request");
    const d = u.key, y = a.get(d);
    if (r && typeof u.action == "number") {
      y && M.has(d) && (o && u.action === 0 ? y.update(!0, u.args) : await M.get(d)?.pane?.actions.get(u.action)?.(u.args));
      return;
    }
    typeof u.opened != "boolean" && i("Invalid_request");
    const m = () => {
      M.delete(d), te.delete(d), r || kt(d, /* @__PURE__ */ new Map());
    };
    if (!u.opened) {
      m(), a.delete(d), y && await s(y.handlers);
      return;
    }
    if (typeof u.visible == "boolean") {
      if (!y) return;
      if (!u.visible) {
        m(), y.update(!1);
        return;
      }
    } else y && M.has(d) && i("Invalid_request");
    const _ = y?.handlers ?? /* @__PURE__ */ new Set();
    try {
      let S = y;
      if (S)
        S.update(!0);
      else {
        const F = /* @__PURE__ */ new Set();
        let A = { visible: !0, focused: !1, size: null };
        const H = t({
          id: d,
          paneId: typeof u.paneId == "string" ? u.paneId : void 0,
          onClose: (T) => {
            _.add(T);
          },
          onViewChange(T) {
            return o || i("Unsupported"), T(A), F.add(T), () => {
              F.delete(T);
            };
          }
        });
        typeof H != "function" && i("Invalid_request"), S = { build: H, handlers: _, update(T, O) {
          if (O && typeof O == "object" && !Array.isArray(O) && typeof O.focused == "boolean" && typeof O.width == "number" && typeof O.height == "number")
            A = { visible: T, focused: O.focused, size: { width: O.width, height: O.height } };
          else {
            if (T === A.visible) return;
            A = { visible: T, focused: !1, size: null };
          }
          for (const L of F)
            try {
              L(A);
            } catch (G) {
              B("error", [G]);
            }
        } };
      }
      await De(d, S.build, !0, r), a.set(d, S);
    } catch (S) {
      throw y || await s(_), S;
    }
  });
  try {
    const u = { ...n, instanceSlot: c, ...r ? { instanceVersion: o ? 3 : 2 } : {} };
    await l((d) => d.registerSurface(u));
  } catch (u) {
    throw Oe([Promise.resolve(c)]), u;
  }
}
function P(e, ...t) {
  const n = p([e, ...t]);
  return l((r) => r.graphSchema(n));
}
const me = /* @__PURE__ */ new Set();
function lt(e) {
  typeof e != "function" && i("Invalid_request"), (!$?.grantedCapabilities.includes("graph_read") || !$.grantedCapabilities.includes("db_query")) && i("Permission_denied"), he.has("db") || K("db", async (n) => {
    for (const r of [...me])
      me.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return me.add(t), () => {
    me.delete(t);
  };
}
let rn = 0;
const ke = /* @__PURE__ */ new Set();
async function on(e, t) {
  const { query: n, limit: r = 64 } = e, o = p(e.inputs ?? []);
  (!n || typeof n != "string" || !Array.isArray(o) || !Number.isInteger(r) || r < 1 || r > 128 || typeof t != "function") && i("Invalid_request"), await Ce("query", async (y) => {
    for (const m of [...ke])
      if (ke.has(m))
        try {
          await m(y.reset === !0);
        } catch (I) {
          B("error", [I]);
        }
  });
  const a = ++rn;
  let s = 0, c = !1;
  const u = async (y) => {
    const m = await l((_) => _.queryWindow([a, y ? 0 : s, r, n, o]));
    if (c || m === null) return;
    const I = m;
    await t(I), s = I.revision;
  }, d = async () => {
    c || (c = !0, ke.delete(u), await l((y) => y.queryWindow([a])));
  };
  try {
    return await u(!0), ke.add(u), d;
  } catch (y) {
    throw await d(), y;
  }
}
async function Y(e, t, n = "") {
  (typeof t != "string" || !t || typeof n != "string") && i("Invalid_request"), await l((r) => r.workspace(e, t, n));
}
async function Fe() {
  return await l((t) => t.workspace("snapshot", "", ""));
}
const Ie = /* @__PURE__ */ new Set();
async function an(e) {
  typeof e != "function" && i("Invalid_request"), await Ce("workspace", async () => {
    if (!Ie.size) return;
    const r = await Fe();
    for (const o of Ie)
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
  return await n(await Fe()), Ie.add(n), () => {
    Ie.delete(n);
  };
}
const w = j({
  ready: Bt,
  provideModel: wt,
  get baseInfo() {
    return $ || i("Invalid_request"), $;
  },
  Workspace: j({
    snapshot: Fe,
    /** Delivers an initial snapshot. Dispose when the owning view closes. */
    onChanged: an,
    activateTab: (e) => Y("activateTab", e),
    closeTab: (e) => Y("closeTab", e),
    moveTab: (e, t) => Y("moveTab", e, t),
    newTab: (e) => Y("newTab", e),
    focusPane: (e) => Y("focusPane", e),
    closePane: (e) => Y("closePane", e),
    openPane: (e) => Y("openPane", N(e)),
    split: (e) => Y("split", e),
    addSidebarWidget(e, t) {
      return W(ue({ key: e, title: e }, t, "sidebar-widget"));
    },
    /** Supply ordered built-in sections or replace the entire sidebar content
     * with a reactive view. The host keeps the window controls and resize handle. */
    registerSidebar(e, t) {
      return typeof t == "function" ? W(ue({ key: e, title: e }, t, "sidebar")) : l((n) => n.registerWorkspaceProvider("sidebar", N(e), () => t));
    },
    /** Add a short label to each visible tab. The host handles focus, drag and close. */
    registerTabBadge(e, t) {
      return typeof t != "function" && i("Invalid_request"), l((n) => n.registerWorkspaceProvider(
        "workspace.tab",
        N(e),
        ({ input: r }) => ({ badge: t(r) })
      ));
    },
    registerLayout(e, t) {
      return (!t || typeof t.tabs != "function" || typeof t.arrange != "function" || typeof t.canvas != "function") && i("Invalid_request"), l((n) => n.registerWorkspaceProvider("layout", N(e), (r) => {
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
      return W(ue({ key: e, title: e }, t, "review-widget"));
    },
    /** Reorder the native controls without access to the card or its schedule. */
    registerAnswerFooter(e, t) {
      return typeof t != "function" && i("Invalid_request"), l((n) => n.registerWorkspaceProvider(
        "flashcards.answer.footer",
        N(e),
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
        (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), le(a.name);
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
      return K("macro-render", e);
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
      const r = g(e), o = Dt(t), a = Ot(n);
      return l((s) => s.insertBatchBlock(r, o, a));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = g(e), o = V(t), a = ot(n);
      return l(
        (s) => s.insertPageBlock(r, o, "prepend", a)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = g(e), o = V(t), a = ot(n);
      return l(
        (s) => s.insertPageBlock(r, o, "append", a)
      );
    },
    patchBlockProperties(e, t) {
      const n = g(e), r = de(t, !0);
      return l((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = g(e), r = de(t);
      return l((o) => o.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = g(e), o = V(t), a = p(n);
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request");
      const { properties: s = {}, ...c } = a, u = de(s), d = Ee(c);
      return l(
        (y) => y.createBlockWithProperties(r, o, d, u)
      );
    },
    getCurrentPageBlocksTree() {
      return l((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return l((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = g(e), r = Tt(t);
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
      const r = V(e), o = p(n);
      if (r.trim() || i("Invalid_request"), t !== void 0) {
        const a = p(t);
        (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request"), Object.keys(a).length && i("Unsupported");
      }
      (!o || typeof o != "object" || Array.isArray(o)) && i("Invalid_request");
      for (const [a, s] of Object.entries(o))
        a === "customUUID" ? (typeof s != "string" && i("Invalid_request"), Ee({ customUUID: s })) : a === "redirect" ? s !== !1 && i("Unsupported") : ["journal", "class", "schema"].includes(a) ? i("Unsupported") : i("Invalid_request");
      return l((a) => a.createPage(r, o));
    },
    renamePage(e, t) {
      const n = g(e), r = V(t);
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
      const n = rt(t), r = g(e);
      return l(
        (o) => n ? o.getBlockTree(r) : o.getBlock(r)
      );
    },
    getPage(e, t) {
      rt(t) && i("Unsupported");
      const n = g(e);
      return l((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = g(e);
      return l((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = g(e), o = V(t), a = Ee(n);
      return l((s) => s.insertBlock(r, o, a));
    },
    updateBlock(e, t, n = {}) {
      const r = g(e), o = V(t), a = p(n);
      (!a || typeof a != "object" || Array.isArray(a)) && i("Invalid_request");
      for (const c of Object.keys(a))
        c === "schema" && i("Unsupported"), c !== "properties" && i("Invalid_request");
      const s = "properties" in a ? a.properties : {};
      (!s || typeof s != "object" || Array.isArray(s)) && i("Invalid_request"), Object.keys(s).length > 32 && i("Resource_limit");
      for (const [c, u] of Object.entries(s))
        le(c), u !== null && !["string", "number", "boolean"].includes(typeof u) && i("Unsupported");
      return l(
        (c) => c.updateBlock(
          r,
          o,
          s
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const o = g(e), a = le(t), s = p(n);
      if (s === null && i("Invalid_request"), Array.isArray(s) || r?.reset || r?.entityId) {
        const c = p(r ?? {});
        for (const [u, d] of Object.entries(c))
          (!["reset", "entityId"].includes(u) || typeof d != "boolean") && i("Invalid_request");
        return P(
          "assignProperty",
          o,
          a,
          Array.isArray(s) ? s : [s],
          c.reset ?? !1,
          c.entityId ?? !1
        );
      }
      return typeof s != "string" && typeof s != "number" && typeof s != "boolean" && i("Unsupported"), Ct(r, ["reset", "entityId"], !0), l((c) => c.upsertBlockProperty(o, a, s));
    },
    removeBlockProperty(e, t) {
      const n = g(e), r = le(t);
      return l((o) => o.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = g(e);
      return l((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ve("block-context-menu", e, t);
    }
  }),
  DB: j({
    watchQuery: on,
    onChanged: lt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && i("Invalid_request"), lt(({ blocks: n, txData: r, txMeta: o }) => {
        const a = n.find((s) => s.uuid === e);
        if (a) return t(a, r, o);
      });
    },
    q: it,
    datascriptQuery: it,
    querySimple: Wt
  }),
  state: Ht,
  ui: f,
  useSettingsSchema(e) {
    if (!ee) return Promise.reject(new x("Unsupported"));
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
      const n = Me(e, t);
      await l((r) => r.terminalOpen(e, n));
    }
  }),
  Process: j({
    async exec(e, t) {
      const n = Me(e, t), r = p(await l((o) => o.processExec(e, n)));
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.stdout != "string" || typeof r.stderr != "string" || typeof r.code != "number" || !Number.isInteger(r.code)) && i("Invalid_request"), { stdout: r.stdout, stderr: r.stderr, code: r.code };
    },
    async spawn(e, t, n = {}) {
      const r = Me(e, t), { onStdout: o, onStderr: a, onExit: s, onError: c } = n, u = await Be((d) => d.processSpawn(e, r), (d) => {
        if (d.type === "stdout" && typeof d.data == "string") return o?.(d.data);
        if (d.type === "stderr" && typeof d.data == "string") return a?.(d.data);
        if (d.type === "exit" && typeof d.code == "number") return s?.(d.code);
        if (d.type === "error") return c?.(new x("Runtime_failure"));
      });
      return j({ write: (d) => u.write(d), close: u.close });
    }
  }),
  Network: j({
    async connectWebSocket(e, t) {
      (typeof e != "string" || typeof t?.onMessage != "function") && i("Invalid_request");
      const { onOpen: n, onMessage: r, onClose: o, onError: a } = t, s = await Be((c) => c.socketConnect(e), (c) => {
        if (c.type === "open") return n?.();
        if (c.type === "text" && typeof c.data == "string") return r(c.data);
        if (c.type === "binary" && typeof c.data == "string") return r(Gt(c.data));
        if (c.type === "exit") return o?.();
        if (c.type === "error") return a?.(new x("Runtime_failure"));
      });
      return j({ send: s.write, close: s.close });
    },
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = ut(e);
      return Xt(await l((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = ut(e), r = en(t);
      await Ce("network", tn);
      const o = p(await l((s) => s.networkFetchStream(n)));
      (!o || typeof o != "object" || Array.isArray(o) || typeof o.streamId != "number" || !Number.isInteger(
        o.streamId
      )) && i("Invalid_request");
      const a = o.streamId;
      return pe.set(a, r), j({
        streamId: a,
        async cancel() {
          pe.delete(a), await l((s) => s.networkCancelStream(a));
        }
      });
    }
  }),
  UI: j({
    /** Register before publishing a column with this key. Requires editor-command. */
    registerLayout(e, t) {
      return (!t || typeof t.widths != "function" || typeof t.layout != "function") && i("Invalid_request"), l((n) => n.registerWorkspaceProvider("ui.layout", N(e), (r) => r.method === "widths" ? t.widths(r.input) : t.layout(r.input)));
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
      const n = N(e), r = M.get(n);
      await De(n, () => t, !1, !!r?.pane);
    },
    /* a popup surface floats anchored below the toolbar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    popup(e, t) {
      return W(ue(e, t, "popup"));
    },
    /** Add a searchable, restorable destination to the workspace. All
     * openings of this surface share its reactive state. */
    pane(e, t) {
      return W(ue(e, t, "pane"));
    },
    /** Create state once per opening. Switching tabs does not close the pane. */
    paneFactory(e, t) {
      return W(nn(e, t));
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
      const n = N(e);
      (typeof t != "string" || t.length === 0 || q(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = N(e);
      (typeof t != "string" || t.length === 0 || q(t) > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && i("Invalid_request"), await l((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return K("key", e);
    }
  }),
  App: j({
    async onInterval(e, t) {
      return (!Number.isInteger(e) || e < 500 || e > 6e4 || typeof t != "function") && i("Invalid_request"), (await Be((r) => r.channelTimer(e), (r) => {
        if (r.type === "tick") return t();
      })).close;
    },
    navigate(e) {
      return l((t) => t.navigate(Vt(e)));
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
      return ve("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ve("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ve("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return K("settings", e);
    },
    onThemeModeChanged(e) {
      return K("theme", e);
    },
    onGraphChanged(e) {
      return K("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return K("link-hover", e);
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
      if (!ee) return Promise.reject(new x("Unsupported"));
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
          (a) => be(a, async () => {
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
async function At() {
  for (; ; ) {
    for (; se.size; ) await Promise.allSettled([...se]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), se.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function be(e, t) {
  ae && i("Invalid_request"), ae = e;
  try {
    const n = await t();
    return Ye(), await At(), n;
  } finally {
    try {
      for (; ye.length; ) {
        const n = ye.shift();
        await l((r) => r.log(n.level, n.text));
      }
      if (ie) {
        const n = ie;
        ie = 0, await l(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ye.length = 0, We = 0, ie = 0, ae = null;
    }
  }
}
async function vn(e) {
  if (ee && i("Invalid_request"), Pe) return [];
  ee = !0;
  try {
    return await be(e, async () => {
      $ = xt(await l((n) => n.getPluginInfo())), Pe = !0;
      const t = [];
      for (const n of Ne.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.($);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), ge.size && await bt(), await At(), [];
    });
  } catch (t) {
    for (const n of Ne.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ee = !1;
  }
}
const sn = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], Re = [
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
], cn = [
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
function ft(e) {
  return e < 10 ? `0${e}` : `${e}`;
}
function Te(e, t, n) {
  return e * 1e4 + t * 100 + n;
}
function Ve(e, t, n) {
  return `${e}-${ft(t)}-${ft(n)}`;
}
function un(e) {
  if (!Number.isInteger(e) || e < 19000101 || e > 29991231) return null;
  const t = Math.floor(e / 1e4), n = Math.floor(e % 1e4 / 100), r = e % 100;
  return n < 1 || n > 12 || r < 1 || r > 31 ? null : { year: t, month: n, day: r };
}
function dt(e = /* @__PURE__ */ new Date()) {
  return Te(e.getFullYear(), e.getMonth() + 1, e.getDate());
}
function ln(e, t, n) {
  const r = e * 12 + (t - 1) + n, o = Math.floor(r / 12), a = (r % 12 + 12) % 12 + 1;
  return { year: o, month: a };
}
function fn(e, t) {
  const n = new Date(e.getFullYear(), e.getMonth(), e.getDate() + t), r = n.getFullYear(), o = n.getMonth() + 1, a = n.getDate();
  return { year: r, month: o, day: a, isoDate: Ve(r, o, a) };
}
function dn(e) {
  const t = new Date(e.getFullYear(), 0, 1);
  return Math.floor((e.getTime() - t.getTime()) / 864e5 / 7) + 1;
}
function yn(e) {
  const t = new Date(Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())), n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  const r = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - r.getTime()) / 864e5 + 1) / 7);
}
function gn(e) {
  const t = parseInt(String(e ?? "1"), 10);
  return Number.isFinite(t) ? ((t - 1) % 7 + 7) % 7 : 0;
}
function hn(e, t, n, r) {
  const o = [];
  for (let I = 0; I < 7; I += 1)
    o.push(sn[(n + I) % 7]);
  const a = new Date(e, t - 1, 1), s = new Date(e, t, 0).getDate(), c = (a.getDay() - n + 7) % 7, u = Math.ceil((c + s) / 7) * 7, d = [];
  let y = Number.POSITIVE_INFINITY, m = 0;
  for (let I = 0; I < u; I += 7) {
    const _ = [];
    for (let A = 0; A < 7; A += 1) {
      const H = I + A - c, T = new Date(e, t - 1, 1 + H), O = T.getFullYear(), L = T.getMonth() + 1, G = T.getDate(), z = Te(O, L, G);
      z < y && (y = z), z > m && (m = z), _.push({
        year: O,
        month: L,
        day: G,
        dayKey: z,
        isoDate: Ve(O, L, G),
        inMonth: O === e && L === t
      });
    }
    const S = _.find((A) => A.inMonth) ?? _[0], F = new Date(S.year, S.month - 1, S.day);
    d.push({
      weekNumber: r ? yn(F) : dn(F),
      cells: _
    });
  }
  return { weekdays: o, rows: d, minDayKey: y, maxDayKey: m };
}
function pn(e, t, n) {
  const r = Te(t, n, 1), o = Te(t, n, 31);
  let a = 0;
  for (const [s, c] of Object.entries(e)) {
    if (!c) continue;
    const u = Number(s);
    u >= r && u <= o && (a += 1);
  }
  return a;
}
function bn(e) {
  const t = {};
  if (Array.isArray(e))
    for (const n of e) {
      const r = Array.isArray(n) ? n[0] : n;
      typeof r == "number" && Number.isFinite(r) && (t[String(r)] = !0);
    }
  return t;
}
async function qt(e, t) {
  const n = `[:find ?d :where [?p :block/journal-day ?d] [(>= ?d ${e})] [(<= ?d ${t})]]`, r = await w.DB.q(n);
  return bn(r);
}
async function wn(e) {
  const t = e * 1e4 + 101, n = e * 1e4 + 1231, r = await qt(t, n), o = {};
  for (const a of Object.keys(r)) {
    const s = Number(a), c = Math.floor(s % 1e4 / 100);
    c >= 1 && c <= 12 && (o[c] = (o[c] ?? 0) + 1);
  }
  return o;
}
async function Ue() {
  try {
    const e = await w.Editor.getCurrentPage();
    if (e && typeof e.journalDay == "number" && Number.isFinite(e.journalDay))
      return e.journalDay;
  } catch {
  }
  return null;
}
const ze = "#ed7722", U = 36, yt = 34, gt = 20, ht = 2, _e = 12, oe = (U - 24) / 2;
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
  const e = /* @__PURE__ */ new Date(), t = w.state(e.getFullYear()), n = w.state(e.getMonth() + 1), r = w.state("calendar"), o = w.state(e.getFullYear()), a = w.state({}), s = w.state({}), c = w.state(null), u = w.state(!1), d = w.state({}), y = w.state(!1);
  let m = 0, I = 0;
  async function _() {
    d.value = await w.Settings.all();
  }
  function S() {
    const h = gn(d.value.firstDayOfWeek), v = d.value.showIsoWeeknumbers === !0;
    return hn(t.value, n.value, h, v);
  }
  async function F() {
    c.value = await Ue();
  }
  async function A() {
    const h = ++m;
    u.value = !0, y.value = !1;
    const v = S();
    try {
      const [D, E] = await Promise.all([
        qt(v.minDayKey, v.maxDayKey),
        Ue()
      ]);
      h === m && (s.value = D, c.value = E);
    } catch {
      h === m && (y.value = !0);
    } finally {
      h === m && (u.value = !1);
    }
  }
  async function H(h) {
    const v = ++I;
    try {
      const D = await wn(h);
      v === I && (a.value = D);
    } catch {
      v === I && (a.value = {});
    }
  }
  function T(h) {
    const v = ln(t.value, n.value, h);
    t.value = v.year, n.value = v.month, A();
  }
  function O() {
    o.value = t.value, r.value = "month-year", H(o.value);
  }
  function L(h, v) {
    t.value = h, n.value = v, r.value = "calendar", A();
  }
  function G(h) {
    h.inMonth || (t.value = h.year, n.value = h.month, A()), c.value = h.dayKey, w.App.navigate({
      kind: "journal",
      date: h.isoDate
    }), d.value.keepOpenOnSelect !== !0 && w.UI.setPopupVisible("main", !1);
  }
  function z(h) {
    const v = /* @__PURE__ */ new Date();
    t.value = v.getFullYear(), n.value = v.getMonth() + 1, r.value = "calendar", c.value = dt(v), A(), w.App.navigate({
      kind: "journal",
      date: Ve(v.getFullYear(), v.getMonth() + 1, v.getDate())
    }), h && d.value.keepOpenOnSelect !== !0 && w.UI.setPopupVisible("main", !1);
  }
  function Pt(h, v, D) {
    const E = s.value[String(h.dayKey)] === !0, C = h.dayKey === v, Z = !C && D !== null && h.dayKey === D, ce = C ? {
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
    }, ne = C ? "primary-foreground" : h.inMonth ? void 0 : "muted-foreground";
    return f.row({ width: U, height: yt, main: "center", cross: "center" }, [
      f.button({
        label: h.isoDate,
        variant: "ghost",
        actionKey: `day:${h.dayKey}`,
        onPress: () => G(h),
        children: [
          f.column({ cross: "center", gap: 1, width: 28, height: 32 }, [
            f.row(ce, [
              f.text({
                content: String(h.day),
                size: 13,
                lineHeight: 24,
                color: ne,
                weight: C || Z ? 600 : 500,
                align: "center"
              })
            ]),
            f.row({ width: 28, height: 4, main: "center", cross: "center" }, [
              ...E && h.inMonth ? [f.row({ width: 4, height: 4, cornerRadius: 2, background: ze }, [])] : []
            ]),
            f.spacer(3)
          ])
        ]
      })
    ]);
  }
  function jt(h) {
    const v = /* @__PURE__ */ new Date(), D = v.getFullYear(), E = v.getMonth() + 1, C = h - _e * 2, Z = Math.floor((C - 12) / 3), ce = a.value, ne = cn.map((Q, we) => {
      const R = we + 1, X = o.value === t.value && R === n.value, Qe = o.value === D && R === E, Xe = ce[R] ?? 0, et = Xe > 0 ? `${Xe}` : "";
      return f.row({ width: Z, height: 40, main: "center", cross: "center" }, [
        f.button({
          label: `${Re[we]} ${o.value}`,
          variant: X ? "primary" : Qe ? "outline" : "ghost",
          actionKey: `pick:${o.value}-${R}`,
          onPress: () => L(o.value, R),
          children: [
            f.column({ cross: "center", gap: 1, width: Z - 10, height: 32 }, [
              f.text({
                content: Q,
                size: 13,
                lineHeight: 18,
                weight: X || Qe ? 600 : 500,
                color: X ? "primary-foreground" : void 0,
                align: "center"
              }),
              f.row({ height: 12, gap: 4, main: "center", cross: "center" }, [
                ...et ? [
                  f.row({
                    width: 4,
                    height: 4,
                    cornerRadius: 2,
                    background: X ? "primary-foreground" : ze
                  }, []),
                  f.text({
                    content: et,
                    size: 10,
                    lineHeight: 12,
                    color: X ? "primary-foreground" : "muted-foreground",
                    align: "center"
                  })
                ] : []
              ])
            ])
          ]
        })
      ]);
    });
    return f.column(
      {
        gap: 8,
        padding: _e,
        width: h,
        background: "card",
        borderColor: "border",
        borderWidth: 1,
        cornerRadius: 10,
        shadow: !0
      },
      [
        f.row({ cross: "center", height: 28, width: C }, [
          f.row({ width: U, main: "center", cross: "center" }, [
            f.button({
              label: "previous year",
              icon: "chevron-left",
              variant: "ghost",
              actionKey: "picker:prev-year",
              onPress: () => {
                o.value -= 1, H(o.value);
              }
            })
          ]),
          f.spacer({ fraction: 1 }),
          f.button({
            label: String(o.value),
            variant: "ghost",
            actionKey: "picker:close",
            onPress: () => {
              r.value = "calendar";
            },
            children: [
              f.text({
                content: `${o.value} ▴`,
                size: 14,
                weight: 600,
                align: "center"
              })
            ]
          }),
          f.spacer({ fraction: 1 }),
          f.row({ width: U, main: "center", cross: "center" }, [
            f.button({
              label: "next year",
              icon: "chevron-right",
              variant: "ghost",
              actionKey: "picker:next-year",
              onPress: () => {
                o.value += 1, H(o.value);
              }
            })
          ])
        ]),
        f.grid({ columns: 3, gap: 6 }, ne),
        f.row({ cross: "center", height: 26, width: C }, [
          f.spacer(oe),
          f.button({
            label: "Back",
            variant: "ghost",
            actionKey: "picker:back",
            onPress: () => {
              r.value = "calendar";
            }
          }),
          f.spacer({ fraction: 1 }),
          f.button({
            label: "Today",
            variant: "ghost",
            actionKey: "picker:today",
            onPress: () => z(!1)
          }),
          f.spacer(oe)
        ])
      ]
    );
  }
  await w.UI.popup({ key: "main", title: "Calendar", chrome: "frameless" }, () => {
    const h = d.value.showWeekNumbers === !0 || d.value.showIsoWeeknumbers === !0, v = h ? 8 : 7, D = v * U + (v - 1) * ht, E = D + _e * 2;
    if (r.value === "month-year")
      return jt(E);
    const C = S(), Z = dt(), ce = c.value, ne = pn(s.value, t.value, n.value), Q = [];
    h && Q.push(
      f.row({ width: U, height: gt, main: "center", cross: "center" }, [
        f.text({ content: "Wk", size: 11, weight: 600, color: "muted-foreground", align: "center" })
      ])
    );
    for (const R of C.weekdays)
      Q.push(
        f.row({ width: U, height: gt, main: "center", cross: "center" }, [
          f.text({ content: R, size: 11, weight: 600, color: "muted-foreground", align: "center" })
        ])
      );
    for (const R of C.rows) {
      h && Q.push(
        f.row({ width: U, height: yt, main: "center", cross: "center" }, [
          f.text({
            content: String(R.weekNumber),
            size: 11,
            color: "muted-foreground",
            align: "center"
          })
        ])
      );
      for (const X of R.cells)
        Q.push(Pt(X, Z, ce));
    }
    const we = y.value ? f.row({ gap: 8, cross: "center", height: 26, width: D }, [
      f.spacer(oe),
      f.text({ content: "Could not load journals.", size: 12 }),
      f.spacer({ fraction: 1 }),
      f.button({ label: "Retry", variant: "outline", actionKey: "cal:retry", onPress: A }),
      f.spacer(oe)
    ]) : f.row({ cross: "center", height: 26, width: D }, [
      f.spacer(oe),
      f.row({ gap: 6, cross: "center" }, [
        f.row({ width: 5, height: 5, cornerRadius: 3, background: ze }, []),
        f.text({
          content: u.value ? "Loading…" : `${ne} ${ne === 1 ? "journal" : "journals"}`,
          size: 11,
          color: "muted-foreground"
        })
      ]),
      f.spacer({ fraction: 1 }),
      f.button({
        label: "Today",
        variant: "ghost",
        actionKey: "cal:today",
        onPress: () => z(!0)
      }),
      f.spacer(oe)
    ]);
    return f.column(
      {
        gap: 6,
        padding: _e,
        width: E,
        background: "card",
        borderColor: "border",
        borderWidth: 1,
        cornerRadius: 10,
        shadow: !0
      },
      [
        f.row({ cross: "center", height: 28, width: D }, [
          f.row({ width: U, main: "center", cross: "center" }, [
            f.button({
              label: "previous month",
              icon: "chevron-left",
              variant: "ghost",
              actionKey: "cal:prev-month",
              onPress: () => T(-1)
            })
          ]),
          f.spacer({ fraction: 1 }),
          f.button({
            label: `${Re[n.value - 1]} ${t.value}`,
            variant: "ghost",
            actionKey: "cal:open-picker",
            onPress: O,
            children: [
              f.text({
                content: `${Re[n.value - 1]} ${t.value} ▾`,
                size: 14,
                weight: 600,
                align: "center"
              })
            ]
          }),
          f.spacer({ fraction: 1 }),
          f.row({ width: U, main: "center", cross: "center" }, [
            f.button({
              label: "next month",
              icon: "chevron-right",
              variant: "ghost",
              actionKey: "cal:next-month",
              onPress: () => T(1)
            })
          ])
        ]),
        f.grid({ columns: v, gap: ht }, Q),
        we
      ]
    );
  }), await _(), await A(), await w.App.onGraphChanged(() => {
    A();
  }), await w.App.onSettingsChanged(() => {
    _();
  });
  try {
    w.DB.onChanged(() => {
      F();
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
  const xe = await w.Settings.all();
  xe.showTodayBtn !== !1 && await w.App.registerToolbarItem(
    { key: "goto-today", label: "Today's journal", icon: "edit-circle" },
    () => {
      z(!1);
    }
  );
  async function Je(h) {
    let v = /* @__PURE__ */ new Date();
    const D = await Ue();
    if (D !== null) {
      const C = un(D);
      C && (v = new Date(C.year, C.month - 1, C.day));
    }
    const E = fn(v, h);
    c.value = E.year * 1e4 + E.month * 100 + E.day, w.App.navigate({ kind: "journal", date: E.isoDate });
  }
  const Ge = String(xe.hotkeyPrevDay ?? "mod+shift+left"), Ze = String(xe.hotkeyNextDay ?? "mod+shift+right");
  Ge && await w.App.registerShortcut(
    { key: "prev-journal", label: "Go to previous day journal", binding: Ge },
    () => {
      Je(-1);
    }
  ), Ze && await w.App.registerShortcut(
    { key: "next-journal", label: "Go to next day journal", binding: Ze },
    () => {
      Je(1);
    }
  ), await w.Commands.registerEditorCommand(
    { key: "calendar-refresh", label: "Calendar: refresh" },
    () => (A(), [])
  );
});
export {
  vn as run
};
