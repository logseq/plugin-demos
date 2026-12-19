const nt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class F extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Et = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new F(e);
}
function V(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function _(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(l) {
    const b = V(l);
    return r += b, (b > 32768 || r > 65536) && o("Resource_limit"), l;
  }
  function s(l, b) {
    if ((++t > 4096 || b > 16 || (r += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || n.has(l)) && o("Invalid_request");
    const N = Array.isArray(l), W = Object.getPrototypeOf(l);
    (N ? W !== Array.prototype : W !== Object.prototype && W !== null) && o("Invalid_request"), n.add(l);
    try {
      const H = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(H).some((Y) => typeof Y != "string") && o("Invalid_request"), N)
        return l.length > 4096 && o("Resource_limit"), Object.keys(H).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (Y, X) => {
          const z = H[String(X)];
          return (!z || !("value" in z)) && o("Invalid_request"), s(z.value, b + 1);
        });
      const G = /* @__PURE__ */ Object.create(null);
      for (const Y of Object.keys(H)) {
        const X = H[Y];
        "value" in X || o("Invalid_request"), X.value !== void 0 && (G[i(Y)] = s(X.value, b + 1));
      }
      return G;
    } finally {
      n.delete(l);
    }
  }
  return s(e, 0);
}
function w(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return _(e), e.length || o("Invalid_request"), e;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function ot(e) {
  if (e === void 0) return !1;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Rt(e) {
  typeof e != "string" && o("Invalid_request"), _(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function L(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function mt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Ce(e) {
  const t = _(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function ge(e, t = !1) {
  const r = _(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    ye(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function Ut(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Dt(e) {
  const t = _(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const b of Object.keys(s))
      (b === "uuid" || b === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(b) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const l = ge(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(l).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: J(s.content),
      properties: l,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function it(e) {
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), ge("properties" in t ? t.properties : {});
}
function ye(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), V(e) > 64 && o("Resource_limit"), e;
}
function J(e) {
  return typeof e != "string" && o("Invalid_request"), _(e);
}
function Nt(e, t, r = !1) {
  if (e === void 0) return;
  const n = _(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function Wt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > nt.length || t.some((r) => !nt.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), L({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let ie = null, ce = null, Ee = !1, se = !1;
const ae = /* @__PURE__ */ new Set(), Re = [], pe = [];
let Ue = 0;
function Ve(e) {
  return ae.add(e), Promise.prototype.then.call(
    e,
    () => ae.delete(e),
    () => ae.delete(e)
  ), e;
}
class Ht extends Promise {
  then(t, r) {
    return Ve(super.then(t, r));
  }
}
function f(e) {
  if (!ie) return Promise.reject(new F("Invalid_request"));
  const t = e(ie).catch((r) => {
    throw typeof r == "string" && Et.has(r) ? new F(r) : r;
  });
  return Ve(t);
}
function Yt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new F("Unsupported")) : Ee ? e === void 0 ? Promise.resolve() : Promise.reject(new F("Unsupported")) : new Ht(
    (t, r) => Re.push({ callback: e, resolve: t, reject: r })
  );
}
const Vt = 32, Lt = 8192, Gt = 2048;
let oe = 0;
function Kt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(_(e));
  } catch (t) {
    if (t instanceof F) return `<${t.code}>`;
    throw t;
  }
}
function Ft(e, t) {
  let r = 0, n = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const l = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + l > t) break;
    n += i, r += l;
  }
  return n;
}
function te(e, t) {
  if (pe.length >= Vt) {
    oe++;
    return;
  }
  const r = Ft(
    t.map(Kt).join(" "),
    Gt
  ), n = V(r);
  if (Ue + n > Lt) {
    oe++;
    return;
  }
  Ue += n, pe.push({ level: e, text: r });
}
function st(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = _({ query: e, inputs: t });
  return f(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Xt(e) {
  const t = _(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return f((r) => r.querySimple(t));
}
const Le = /* @__PURE__ */ new Map(), Se = /* @__PURE__ */ new Map(), Me = /* @__PURE__ */ new Map();
function Zt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Jt(e) {
  return f(
    (t) => t.allocateCallback(
      (r, n) => be(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function Qt(e, t, r) {
  const n = Zt(e);
  r.set(n, t);
  let i = Se.get(n);
  return i || (i = Jt((s) => {
    const l = Le.get(n);
    if (l) return l(s);
  }), Se.set(n, i)), i;
}
function vt(e) {
  Le.delete(e);
  const t = Se.get(e);
  return t ? (Se.delete(e), t) : null;
}
function bt(e) {
  e.length !== 0 && Promise.all(e).then((t) => f((r) => r.releaseCallbacks(t))).catch(
    (t) => te("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function er(e, t) {
  const r = Me.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = vt(i);
      s && n.push(s);
    }
  bt(n);
}
function tr(e, t) {
  const r = [];
  for (const n of [...Me.get(e) ?? []])
    if (!t.has(n)) {
      const i = vt(n);
      i && r.push(i);
    }
  for (const [n, i] of t) Le.set(n, i);
  t.size === 0 ? Me.delete(e) : Me.set(e, new Set(t.keys())), bt(r);
}
async function je(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && me.has(e))
    return await je(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Qt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return V(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await je(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const l of Object.keys(e)) {
      V(l) > 128 && o("Resource_limit");
      const b = e[l];
      b !== void 0 && (s[l] = await je(b, t + 1, [...r, l], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Ge = /* @__PURE__ */ new Map();
let De = !1, Ne = !1, We = !1;
function kt() {
  if (Ge.size !== 0) {
    if (!ie) {
      We = !0;
      return;
    }
    Ne = !0, !De && (De = !0, Ve(Promise.resolve().then(rr)));
  }
}
async function Ke(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await je(await t(), 0, [e], r);
    await f((i) => i.setUiTree(e, n)), tr(e, r);
  } catch (n) {
    throw er(e, r), n;
  }
}
async function rr() {
  for (; Ne; ) {
    Ne = !1;
    for (const [e, t] of Ge)
      try {
        await Ke(e, t);
      } catch (r) {
        te("error", [r instanceof Error ? r : String(r)]);
      }
  }
  De = !1;
}
const me = /* @__PURE__ */ new WeakSet();
function nr(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, kt());
    }
  };
  return me.add(r), r;
}
function ze(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), V(e) > 64 && o("Resource_limit"), e;
}
function E(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function M(e, t) {
  return Object.freeze({ type: e, ...t });
}
const v = L({
  text(e) {
    return typeof e == "string" ? M("text", { content: e }) : (E(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), M("text", e));
  },
  button(e) {
    return E(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), M("button", e);
  },
  input(e) {
    return E(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), M("text-input", e);
  },
  checkbox(e) {
    return E(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), M("checkbox", e);
  },
  link(e) {
    return E(e, ["label", "url"]), M("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? M("column", { children: e }) : (E(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), M("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? M("row", { children: e }) : (E(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !me.has(e.flexWrap) && o("Invalid_request"), M("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return M("grid", { columns: 1, children: e });
    E(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && me.has(r)) && o("Invalid_request"), M("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return E(e, ["diameter", "fill", "stroke", "strokeWidth"]), M("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return E(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), M("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? M("overlay", { children: e }) : (E(e, ["alignment", "children"]), M("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return E(e, ["alignment", "child"]), M("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return E(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), M("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && me.has(t)) && o("Invalid_request"), M("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return M("divider", {});
  },
  spacer(e) {
    return M("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return M("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? M("canvas", { children: e }) : (E(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), M("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return E(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return E(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return E(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), M("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return E(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), M("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return E(e, ["tex", "display", "color", "fontSize"]), M("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? M("rich-text", { runs: e }) : (E(e, ["runs"]), M("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return E(e, ["key", "group", "child"]), M("drop-target", e);
  },
  dragSource(e) {
    E(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return M("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return E(e, ["uuid", "editable"]), M("block", e);
  }
});
function Ie(e, t, r) {
  if (!se) return Promise.reject(new F("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = _(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), f(
    (s) => s.registerChrome(
      _(i),
      (l, b) => be(l, async () => (await r(b), []))
    )
  );
}
function at(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const i = t.title, s = t.uuid;
    if (typeof i == "string" && i.length > 0 && n.length === 2)
      return { kind: r, title: i };
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    o("Invalid_request");
  }
  if (r === "block") {
    const i = t.uuid;
    if (typeof i == "string" && n.length === 2) return { kind: r, uuid: i };
    o("Invalid_request");
  }
  if (r === "journal") {
    const i = t.date;
    if (typeof i == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(i))
      return { kind: r, date: i };
    o("Invalid_request");
  }
  o("Invalid_request");
}
const he = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, ct = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function Q(e, t) {
  return typeof t != "function" && o("Invalid_request"), he[e].push(t), ct[e] ? Promise.resolve() : f(
    (r) => r.subscribeEvent(
      e,
      (n, i) => be(n, async () => {
        const s = _(i);
        for (const l of he[e]) await l(s);
        return [];
      })
    )
  ).then(
    () => {
      ct[e] = !0;
    },
    (r) => {
      const n = he[e].indexOf(t);
      throw n >= 0 && he[e].splice(n, 1), r;
    }
  );
}
const or = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], ir = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function lt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const b of Object.keys(r))
    ["url", "method", "headers", "body"].includes(b) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), V(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  or.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const b = Object.entries(r.headers);
    b.length > 32 && o("Resource_limit");
    const N = /* @__PURE__ */ new Set();
    for (const [W, H] of b) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(W) || V(W) > 64 || typeof H != "string" || /[\u0000-\u001f\u007f]/.test(H)) && o("Invalid_request"), V(H) > 2048 && o("Resource_limit");
      const G = W.toLowerCase();
      (ir.has(G) || N.has(G)) && o("Invalid_request"), N.add(G), s[W] = H;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), V(r.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (l.body = r.body), _(l);
}
function sr(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), L({
    status: r.status,
    headers: mt(r.headers),
    body: r.body
  });
}
const ve = /* @__PURE__ */ new Map();
let de = null;
function ar(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || o("Invalid_request");
    const i = t[n];
    typeof i != "function" && o("Invalid_request"), n === "onResponse" ? r.onResponse = i : n === "onChunk" ? r.onChunk = i : n === "onDone" ? r.onDone = i : r.onError = i;
  }
  return r;
}
async function cr(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = ve.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: mt(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (ve.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (ve.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function lr() {
  if (!de) {
    const e = Q(
      "network",
      (t) => cr(t)
    );
    de = e, e.catch(() => {
      de === e && (de = null);
    });
  }
  return de;
}
function ur(e, t) {
  const r = _(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (V(r.key) > 64 || V(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function $e(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = ur(e, t), i = n.key;
  await f((s) => s.registerSurface(n)), r !== void 0 && (await Ke(i, r), Ge.set(i, r));
}
function U(e, ...t) {
  const r = _([e, ...t]);
  return f((n) => n.graphSchema(r));
}
const Ae = /* @__PURE__ */ new Set();
function ut(e) {
  typeof e != "function" && o("Invalid_request"), (!ce?.grantedCapabilities.includes("graph_read") || !ce.grantedCapabilities.includes("db_query")) && o("Permission_denied"), he.db.length || Q("db", async (r) => {
    for (const n of [...Ae])
      Ae.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return Ae.add(t), () => {
    Ae.delete(t);
  };
}
const j = L({
  ready: Yt,
  get baseInfo() {
    return ce || o("Invalid_request"), ce;
  },
  Editor: L({
    getAllTags: () => U("getAllTags"),
    getAllProperties: () => U("getAllProperties"),
    getTagsByName: (e) => U("getTagsByName", e),
    getTag: (e) => U("getTag", w(e)),
    getTagObjects: (e) => U("getTagObjects", w(e)),
    getProperty: (e) => U("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return U("createTag", e, n);
      const i = _(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), ye(s.name);
      return U("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return U("upsertProperty", e, t, r);
    },
    removeProperty: (e) => U("removeProperty", e),
    addBlockTag(e, t) {
      return U("addBlockTag", w(e), w(t));
    },
    removeBlockTag(e, t) {
      return U("removeBlockTag", w(e), w(t));
    },
    addTagProperty(e, t) {
      return U("addTagProperty", w(e), w(t));
    },
    removeTagProperty(e, t) {
      return U("removeTagProperty", w(e), w(t));
    },
    addTagExtends(e, t) {
      return U("addTagExtends", w(e), w(t));
    },
    removeTagExtends(e, t) {
      return U("removeTagExtends", w(e), w(t));
    },
    setPropertyNodeTags(e, t) {
      return U("setPropertyNodeTags", w(e), t);
    },
    addPropertyValueChoices(e, t) {
      return U("addPropertyValueChoices", w(e), t.map(w));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return Q("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await f((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = w(e), i = Dt(t), s = Ut(r);
      return f((l) => l.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = w(e), i = J(t), s = it(r);
      return f(
        (l) => l.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = w(e), i = J(t), s = it(r);
      return f(
        (l) => l.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = w(e), n = ge(t, !0);
      return f((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = w(e), n = ge(t);
      return f((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = w(e), i = J(t), s = _(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: l = {}, ...b } = s, N = ge(l), W = Ce(b);
      return f(
        (H) => H.createBlockWithProperties(n, i, W, N)
      );
    },
    getCurrentPageBlocksTree() {
      return f((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return f((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = w(e), n = Rt(t);
      return f((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = w(e);
      return f((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return f((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), f((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = w(e);
      return f((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = w(e);
      return f((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = w(e);
      return f((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = w(e), i = w(t), s = _(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([l, b]) => !["before", "children"].includes(l) || typeof b != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), f((l) => l.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = J(e), i = _(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = _(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, l] of Object.entries(i))
        s === "customUUID" ? (typeof l != "string" && o("Invalid_request"), Ce({ customUUID: l })) : s === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return f((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = w(e), n = J(t);
      return n.trim() || o("Invalid_request"), f((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = w(e);
      return f((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = w(e);
      return f((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = w(e);
      return f((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await f((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await f((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => f((e) => e.getCurrentBlock()),
    getCurrentPage: () => f((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = ot(t), n = w(e);
      return f(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      ot(t) && o("Unsupported");
      const r = w(e);
      return f((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = w(e);
      return f((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = w(e), i = J(t), s = Ce(r);
      return f((l) => l.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = w(e), i = J(t), s = _(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const b of Object.keys(s))
        b === "schema" && o("Unsupported"), b !== "properties" && o("Invalid_request");
      const l = "properties" in s ? s.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [b, N] of Object.entries(l))
        ye(b), N !== null && !["string", "number", "boolean"].includes(typeof N) && o("Unsupported");
      return f(
        (b) => b.updateBlock(
          n,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = w(e), s = ye(t), l = _(r);
      if (l === null && o("Invalid_request"), Array.isArray(l) || n?.reset || n?.entityId) {
        const b = _(n ?? {});
        for (const [N, W] of Object.entries(b))
          (!["reset", "entityId"].includes(N) || typeof W != "boolean") && o("Invalid_request");
        return U(
          "assignProperty",
          i,
          s,
          Array.isArray(l) ? l : [l],
          b.reset ?? !1,
          b.entityId ?? !1
        );
      }
      return typeof l != "string" && typeof l != "number" && typeof l != "boolean" && o("Unsupported"), Nt(n, ["reset", "entityId"], !0), f((b) => b.upsertBlockProperty(i, s, l));
    },
    removeBlockProperty(e, t) {
      const r = w(e), n = ye(t);
      return f((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = w(e);
      return f((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Ie("block-context-menu", e, t);
    }
  }),
  DB: L({
    onChanged: ut,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), ut(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((l) => l.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: st,
    datascriptQuery: st,
    querySimple: Xt
  }),
  state: nr,
  ui: v,
  useSettingsSchema(e) {
    if (!se) return Promise.reject(new F("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = _(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return f((r) => r.useSettingsSchema(t));
  },
  Settings: L({
    async all() {
      const e = await f((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await f((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const r = _(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), f((n) => n.updateSetting(e, r));
    }
  }),
  Network: L({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = lt(e);
      return sr(await f((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = lt(e), n = ar(t);
      await lr();
      const i = _(await f((l) => l.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return ve.set(s, n), L({
        streamId: s,
        async cancel() {
          ve.delete(s), await f((l) => l.networkCancelStream(s));
        }
      });
    }
  }),
  UI: L({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await f((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && o("Invalid_request");
      const i = await f((l) => l.showToast(e, n)), s = _(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return $e("panel", e, t);
    },
    async setTree(e, t) {
      const r = ze(e);
      await Ke(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), $e("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), $e("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await f((r) => r.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && o("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
        for (const r of ["x", "y", "width", "height"])
          (typeof t[r] != "number" || !Number.isFinite(t[r])) && o("Invalid_request");
        (t.width < 0 || t.height < 0) && o("Invalid_request");
      }
      await f((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = ze(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await f((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ze(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await f((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return Q("key", e);
    }
  }),
  App: L({
    navigate(e) {
      return f((t) => t.navigate(at(e)));
    },
    openInSidebar(e) {
      return f((t) => t.openInSidebar(at(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return f((e) => e.navigateBack());
    },
    navigateForward() {
      return f((e) => e.navigateForward());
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
      return Ie("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Ie("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Ie("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return Q("settings", e);
    },
    onThemeModeChanged(e) {
      return Q("theme", e);
    },
    onGraphChanged(e) {
      return Q("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return Q("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = _(await f((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: L({
    registerEditorCommand(e, t) {
      if (!se) return Promise.reject(new F("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = _(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (V(r.key) > 64 || V(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return f(
        (i) => i.registerEditorCommand(
          n,
          (s) => be(s, async () => {
            const l = await t();
            return _(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: j });
Object.defineProperty(globalThis, "console", {
  value: L({
    log: (...e) => te("info", e),
    info: (...e) => te("info", e),
    warn: (...e) => te("warn", e),
    error: (...e) => te("error", e),
    debug: (...e) => te("debug", e)
  })
});
async function wt() {
  for (; ; ) {
    for (; ae.size; ) await Promise.allSettled([...ae]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), ae.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function be(e, t) {
  ie && o("Invalid_request"), ie = e;
  try {
    const r = await t();
    return We && (We = !1, kt()), await wt(), r;
  } finally {
    try {
      for (; pe.length; ) {
        const r = pe.shift();
        await f((n) => n.log(r.level, r.text));
      }
      if (oe) {
        const r = oe;
        oe = 0, await f(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      pe.length = 0, Ue = 0, oe = 0, ie = null;
    }
  }
}
async function qr(e) {
  if (se && o("Invalid_request"), Ee) return [];
  se = !0;
  try {
    return await be(e, async () => {
      ce = Wt(await f((r) => r.getPluginInfo())), Ee = !0;
      const t = [];
      for (const r of Re.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(ce);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await wt(), [];
    });
  } catch (t) {
    for (const r of Re.splice(0))
      r.reject(t);
    throw t;
  } finally {
    se = !1;
  }
}
const dr = `[:find ?uuid ?day
  :where
  [?page :block/uuid ?uuid]
  [?page :block/journal-day ?day]]`, fr = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]]`, yr = 48, hr = 96, _e = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#fb7185", "#22d3ee", "#c084fc", "#f97316"], dt = "#020617", gr = "#0f172ae8", pr = "#334155", ft = "#e2e8f0", K = "#94a3b8", mr = "#2563eb88", ne = "#f8fafc", fe = "#f59e0b", vr = "#67e8f9";
function br(e) {
  return (Array.isArray(e) ? e : []).filter(
    (t) => Array.isArray(t) && t.length >= 4 && t.every((r) => typeof r == "string")
  );
}
function kr(e) {
  return (Array.isArray(e) ? e : []).filter(
    (t) => Array.isArray(t) && t.length >= 2 && typeof t[0] == "string" && typeof t[1] == "number" && Number.isFinite(t[1])
  );
}
function ee(e, t = 28) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, Math.max(1, t - 1)).join("")}…` : e;
}
function He(e) {
  let t = 2166136261;
  for (let r = 0; r < e.length; r += 1)
    t ^= e.charCodeAt(r), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function wr(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0) ?? 0;
    t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function yt(e, t) {
  if (wr(e) <= t) return e;
  let r = 0, n = 0;
  for (const i of e) {
    const s = i.codePointAt(0) ?? 0, l = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + l > t) break;
    r += l, n += i.length;
  }
  return e.slice(0, n);
}
function Ye(e) {
  const t = typeof e.createdAt == "number" && Number.isFinite(e.createdAt) ? e.createdAt : 0, r = typeof e.updatedAt == "number" && Number.isFinite(e.updatedAt) ? e.updatedAt : 0;
  return t > 1e9 ? t : r > 1e9 ? r : 0;
}
function xr(e) {
  if (!Number.isFinite(e) || e <= 0) return 0;
  const t = Math.floor(e / 1e4), r = Math.floor(e % 1e4 / 100), n = Math.floor(e % 100);
  return t < 1e3 || r < 1 || r > 12 || n < 1 || n > 31 ? 0 : Date.UTC(t, r - 1, n);
}
function qe(e, t) {
  const r = t.get(e.uuid);
  return r ? xr(r) : Ye(e);
}
function Ir(e) {
  const t = e.toLowerCase();
  if (t.includes("/")) {
    const n = t.split("/")[0].replace(/[^\p{L}\p{N}]+/gu, "");
    if (n.length >= 2) return n;
  }
  const r = /* @__PURE__ */ new Set(["the", "and", "for", "with", "notes", "note", "page"]);
  for (const n of t.split(/[^\p{L}\p{N}]+/gu))
    if (n.length >= 3 && !r.has(n)) return n;
  return "notes";
}
function Pe(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "unknown error");
}
function ht(e) {
  if (!e) return "unknown time";
  try {
    return new Date(e).toISOString().slice(0, 10);
  } catch {
    return "unknown time";
  }
}
function Be(e, t, r) {
  const n = e[t];
  return typeof n == "string" && n.trim() ? n.trim() : r;
}
function Ar(e) {
  if (!/^http:\/\//i.test(e)) return !1;
  let r = e.slice(7).split(/[/?#]/)[0].split("@").pop() ?? "";
  return r.startsWith("[") ? r = r.slice(1, r.indexOf("]")) : (r.match(/:/g) ?? []).length === 1 && (r = r.slice(0, r.indexOf(":"))), r = r.toLowerCase(), !(r === "localhost" || r === "::1" || /^127(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(r));
}
function xt(e, t = [], r = 0) {
  for (const n of e) {
    const i = String(n.content ?? "").trim();
    i && t.push(`${"  ".repeat(Math.min(r, 3))}${i}`), Array.isArray(n.children) && xt(n.children, t, r + 1);
  }
  return t;
}
function _r(e) {
  return e.replace(/^\s*(TODO|DOING|NOW|LATER|DONE)\s+/i, "").replace(/^[-*+]\s+/, "").replace(/[#>*`]/g, "").replace(/\s+/g, " ").trim();
}
function gt(e, t) {
  const r = `${e.title} ${e.cluster} ${t}`.toLowerCase();
  if (e.journal) return "amber time-comet trail";
  if (/code|software|plugin|system|engine/.test(r)) return "neon crystalline machinery";
  if (/people|person|team|human/.test(r)) return "warm harbor lights";
  if (/project|plan|roadmap|task/.test(r)) return "scaffolded citadel terraces";
  if (/idea|concept|knowledge|graph|note/.test(r)) return "aurora archive mist";
  const n = ["violet nebula reef", "blue starlit archipelago", "emerald floating garden", "copper desert observatory"];
  return n[He(e.id) % n.length];
}
function pt(e, t) {
  const r = t.map(_r).filter((s) => s.length >= 8), n = r[0] ? ee(r[0], 128) : "my terrain is still mostly unwritten starlight", i = r[1] ? ` A quieter echo says: ${ee(r[1], 86)}` : "";
  return `“I am ${ee(e.title, 34)}, keeper of the ${e.cluster} realm. ${n}.${i}”`;
}
j.ready(async () => {
  await j.useSettingsSchema([
    { key: "baseUrl", type: "string", title: "OpenAI-compatible base URL", description: "Optional. Empty uses offline content-derived guide voices." },
    { key: "model", type: "string", title: "Model", default: "llama3.1" },
    { key: "apiKey", type: "string", title: "API key", description: "Optional for hosted providers; local Ollama can leave this empty." }
  ]);
  const e = j.state(null), t = j.state(!1), r = j.state("Scan the graph to terraform your knowledge cosmos."), n = j.state(-0.34), i = j.state(0.52), s = j.state(null), l = j.state(null), b = j.state(1), N = j.state("Select a landmark and its guide will speak from the page content."), W = j.state("offline echo"), H = j.state(!1), G = j.state(0), Y = { width: 1280, height: 820 };
  let X = [], z = null, ke = 0, we = 0, le = -1;
  async function Fe() {
    try {
      const c = (await j.App.getHostInfo())?.viewport;
      typeof c?.width == "number" && c.width > 0 && (Y.width = c.width), typeof c?.height == "number" && c.height > 0 && (Y.height = c.height);
    } catch {
    }
  }
  function xe() {
    const a = Math.max(760, Math.round(Y.width)), c = Math.max(280, Math.round(Y.height)), g = a < 980 ? 236 : 302, m = Math.max(420, a - g - 24);
    return {
      width: a,
      height: c,
      worldWidth: m,
      centerX: Math.round(m / 2),
      centerY: Math.round((c - 92) / 2 + 12),
      railY: c - 58,
      railStart: 42,
      railEnd: Math.max(160, m - 56)
    };
  }
  function It(a, c) {
    const g = new Map(a.map((h) => [h.id, h])), m = /* @__PURE__ */ new Map();
    for (const h of c)
      m.has(h.source) || m.set(h.source, []), m.has(h.target) || m.set(h.target, []), m.get(h.source).push(h.target), m.get(h.target).push(h.source);
    for (let h = 0; h < 3; h += 1) {
      let S = !1;
      for (const C of a) {
        const T = /* @__PURE__ */ new Map();
        for (const R of m.get(C.id) ?? []) {
          const D = g.get(R);
          D && T.set(D.cluster, (T.get(D.cluster) ?? 0) + 1);
        }
        const B = [...T.entries()].sort((R, D) => D[1] - R[1] || R[0].localeCompare(D[0]))[0];
        B && B[1] >= 2 && B[0] !== C.cluster && (C.cluster = B[0], S = !0);
      }
      if (!S) break;
    }
    const x = /* @__PURE__ */ new Map();
    for (const h of a) x.set(h.cluster, (x.get(h.cluster) ?? 0) + 1);
    const y = [...x.entries()].sort((h, S) => S[1] - h[1] || h[0].localeCompare(S[0])).slice(0, 7).map(([h]) => h), k = new Set(y);
    for (const h of a)
      k.has(h.cluster) || (h.cluster = "deep field");
    const p = /* @__PURE__ */ new Map();
    for (const h of a) p.set(h.cluster, (p.get(h.cluster) ?? 0) + 1);
    const q = [...p.keys()].sort((h, S) => (p.get(S) ?? 0) - (p.get(h) ?? 0) || h.localeCompare(S)).map((h, S) => ({ key: h, color: _e[S % _e.length], count: p.get(h) ?? 0 })), O = new Map(q.map((h) => [h.key, h.color]));
    for (const h of a) h.color = O.get(h.cluster) ?? _e[0];
    return q;
  }
  function At(a, c, g) {
    const m = /* @__PURE__ */ new Map();
    g.forEach((y, k) => {
      const p = k * 2.399963 + 0.4, P = g.length <= 1 ? 0 : k / (g.length - 1) * 2 - 1, q = Math.sqrt(Math.max(0, 1 - P * P));
      m.set(y.key, {
        x: Math.cos(p) * q * 220,
        y: P * 132,
        z: Math.sin(p) * q * 220
      });
    });
    for (const y of a) {
      const k = m.get(y.cluster) ?? { x: 0, y: 0, z: 0 }, p = He(y.id), P = p % 628 / 100, q = 24 + p % 71;
      y.x = k.x + Math.cos(P) * q, y.y = k.y + ((p >>> 8) % 91 - 45), y.z = k.z + Math.sin(P) * q, y.vx = 0, y.vy = 0, y.vz = 0;
    }
    const x = c.map((y) => [a.findIndex((k) => k.id === y.source), a.findIndex((k) => k.id === y.target)]).filter(([y, k]) => y >= 0 && k >= 0);
    for (let y = 0; y < 72; y += 1) {
      const k = 1 - y / 88;
      for (let p = 0; p < a.length; p += 1)
        for (let P = p + 1; P < a.length; P += 1) {
          const q = a[p], O = a[P];
          let h = q.x - O.x, S = q.y - O.y, C = q.z - O.z, T = h * h + S * S + C * C;
          T < 4 && (h = 1, S = 0.5, C = 0.25, T = 4);
          const B = Math.sqrt(T), R = Math.min(8, 2250 / T * k), D = h / B * R, u = S / B * R, I = C / B * R;
          q.vx += D, q.vy += u, q.vz += I, O.vx -= D, O.vy -= u, O.vz -= I;
        }
      for (const [p, P] of x) {
        const q = a[p], O = a[P], h = O.x - q.x, S = O.y - q.y, C = O.z - q.z, T = Math.max(1, Math.sqrt(h * h + S * S + C * C)), B = (T - 112) * 0.014 * k, R = h / T * B, D = S / T * B, u = C / T * B;
        q.vx += R, q.vy += D, q.vz += u, O.vx -= R, O.vy -= D, O.vz -= u;
      }
      for (const p of a) {
        const P = m.get(p.cluster) ?? { x: 0, y: 0, z: 0 };
        p.vx += (P.x - p.x) * 6e-3 * k - p.x * 15e-4, p.vy += (P.y - p.y) * 6e-3 * k - p.y * 15e-4, p.vz += (P.z - p.z) * 6e-3 * k - p.z * 15e-4, p.x += p.vx * 0.58, p.y += p.vy * 0.58, p.z += p.vz * 0.58, p.vx *= 0.62, p.vy *= 0.62, p.vz *= 0.62;
      }
    }
  }
  async function _t(a) {
    const c = ++we;
    H.value = !0, W.value = "gathering echoes", N.value = "The guide is listening to the page…";
    try {
      const g = await j.Editor.getPageBlocksTree(a.id), m = xt(Array.isArray(g) ? g : []).slice(0, 8), x = yt(m.join(`
`), 1800);
      let y = pt(a, m), k = "offline echo";
      const p = await j.Settings.all(), P = Be(p, "baseUrl", "").replace(/\/+$/, ""), q = Be(p, "model", "llama3.1"), O = Be(p, "apiKey", "");
      if (P && !Ar(P))
        try {
          const h = await j.Network.fetch({
            url: `${P}/chat/completions`,
            method: "POST",
            headers: {
              "content-type": "application/json",
              ...O ? { authorization: `Bearer ${O}` } : {}
            },
            body: JSON.stringify({
              model: q,
              stream: !1,
              messages: [
                {
                  role: "system",
                  content: "You are a concise museum guide embodied as one concept in a knowledge cosmos. Speak in first person, stay grounded in the supplied notes, and mention one relationship or gap. Maximum 70 words."
                },
                {
                  role: "user",
                  content: `Concept: ${a.title}
Realm: ${a.cluster}
Atmosphere: ${gt(a, x)}
Notes:
${x || "(no blocks)"}`
                }
              ]
            })
          });
          if (h.status >= 200 && h.status < 300) {
            const C = JSON.parse(h.body).choices?.[0]?.message?.content;
            typeof C == "string" && C.trim() && (y = yt(C.trim(), 700), k = "AI guide");
          }
        } catch {
          k = "offline echo · AI unavailable";
        }
      else P && (k = "offline echo · insecure endpoint rejected");
      if (c !== we) return;
      N.value = y, W.value = k;
    } catch (g) {
      if (c !== we) return;
      N.value = pt(a, []), W.value = "offline echo", r.value = `Guide could not read this page: ${Pe(g)}`;
    } finally {
      c === we && (H.value = !1);
    }
  }
  function ue(a, c = !0) {
    const g = e.value?.nodes.find((m) => m.id === a);
    g && (s.value = a, l.value = a, c && (r.value = `Traveled to ${g.title}. linked roads are bright; use a destination below to keep walking.`), _t(g));
  }
  async function Xe() {
    if (!t.value) {
      t.value = !0, r.value = "Terraforming landmarks, stargate roads, and history comets…";
      try {
        await Fe();
        const a = (await j.Editor.getAllPages()).filter((d) => d?.uuid && (d.title || d.name)), c = br(await j.DB.q(fr)), g = kr(await j.DB.q(dr)), m = new Map(g.map(([d, A]) => [d, A])), x = new Set(a.map((d) => d.uuid)), y = /* @__PURE__ */ new Map(), k = /* @__PURE__ */ new Set(), p = [];
        for (const d of c) {
          const [, A, , $] = d;
          if (!x.has(A) || !x.has($) || A === $) continue;
          const re = A < $ ? `${A}|${$}` : `${$}|${A}`;
          k.has(re) || (k.add(re), p.push({ source: A, target: $ }), y.set(A, (y.get(A) ?? 0) + 1), y.set($, (y.get($) ?? 0) + 1));
        }
        const P = [...a].sort(
          (d, A) => (y.get(A.uuid) ?? 0) - (y.get(d.uuid) ?? 0) || qe(A, m) - qe(d, m) || Ye(A) - Ye(d) || String(d.title ?? d.name).localeCompare(String(A.title ?? A.name))
        ).slice(0, yr), q = new Set(P.map((d) => d.uuid)), O = p.filter((d) => q.has(d.source) && q.has(d.target)).slice(0, hr), h = /* @__PURE__ */ new Map();
        for (const d of O)
          h.set(d.source, (h.get(d.source) ?? 0) + 1), h.set(d.target, (h.get(d.target) ?? 0) + 1);
        const S = P.map((d) => qe(d, m)).filter((d) => d > 0).sort((d, A) => d - A), C = S[0] ?? 0, T = S[S.length - 1] ?? C, B = C && T > C ? (T - C) / Math.max(1, P.length) : 864e5, R = P.map((d, A) => ({
          id: d.uuid,
          title: String(d.title ?? d.name ?? "Untitled"),
          cluster: Ir(String(d.title ?? d.name ?? "notes")),
          color: _e[0],
          createdAt: qe(d, m) || (C ? C + A * B : A * B),
          degree: h.get(d.uuid) ?? 0,
          journal: m.has(d.uuid),
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0
        })), D = It(R, O);
        At(R, O, D);
        const u = R.map((d) => d.createdAt).sort((d, A) => d - A);
        e.value = {
          nodes: R,
          edges: O,
          totalPages: a.length,
          totalEdges: p.length,
          minTime: u[0] ?? 0,
          maxTime: u[u.length - 1] ?? 0,
          clusters: D
        }, le = -1;
        const I = R.find((d) => d.degree > 0) ?? R[0];
        I && ue(I.id, !1), r.value = `Terraformed ${R.length}/${a.length} pages into ${D.length} realms. Drag space to orbit; click landmarks or walk their roads.`;
      } catch (a) {
        r.value = `Cosmos scan failed: ${Pe(a)}`;
      } finally {
        t.value = !1;
      }
    }
  }
  function qt() {
    const a = e.value?.nodes.find((c) => c.id === l.value);
    return a ? { x: a.x, y: a.y, z: a.z } : { x: 0, y: 0, z: 0 };
  }
  function Pt(a, c, g) {
    const m = qt(), x = a.x - m.x, y = a.y - m.y, k = a.z - m.z, p = Math.cos(i.value), P = Math.sin(i.value), q = Math.cos(n.value), O = Math.sin(n.value), h = x * p + k * P, S = -x * P + k * p, C = y * q - S * O, T = y * O + S * q, B = Math.max(0.42, Math.min(1.42, 500 / (500 + T)));
    return {
      ...a,
      sx: c + h * B,
      sy: g + C * B,
      scale: B,
      radius: Math.max(3, Math.round((a.journal ? 5.2 : 4.2 + Math.min(7, a.degree * 0.9)) * B))
    };
  }
  function Mt(a, c) {
    let g = null, m = Number.POSITIVE_INFINITY;
    for (const x of X) {
      const y = Math.sqrt((x.sx - a) ** 2 + (x.sy - c) ** 2);
      y <= Math.max(17, x.radius + 7) && y < m && (g = x, m = y);
    }
    return g;
  }
  function Oe(a) {
    const c = xe(), g = Math.max(0, Math.min(1, (a - c.railStart) / Math.max(1, c.railEnd - c.railStart)));
    Math.abs(g - b.value) > 4e-3 && (b.value = g);
  }
  function jt() {
    const a = e.value;
    if (!a) return;
    const c = Math.max(1, a.maxTime - a.minTime), g = a.minTime + c * b.value, m = a.nodes.filter((k) => k.journal), y = [...m.length ? m : a.nodes].sort(
      (k, p) => Math.abs(k.createdAt - g) - Math.abs(p.createdAt - g) || k.title.localeCompare(p.title)
    )[0];
    y && (ue(y.id, !1), r.value = `History comet landed on ${y.title} · ${ht(y.createdAt)}.`);
  }
  function St(a) {
    const c = a;
    if (typeof c.x != "number" || typeof c.y != "number") return;
    const g = xe();
    if (c.type === "down") {
      ke = 0;
      const m = Mt(c.x, c.y);
      if (c.x >= g.railStart - 8 && c.x <= g.railEnd + 8 && Math.abs(c.y - g.railY) <= 9 || !m && c.y >= g.railY - 18) {
        z = { x: c.x, y: c.y, rotX: n.value, rotY: i.value, nodeId: null, mode: "history", moved: !0 }, Oe(c.x);
        return;
      }
      z = {
        x: c.x,
        y: c.y,
        rotX: n.value,
        rotY: i.value,
        nodeId: m?.id ?? null,
        mode: m ? "node" : "rotate",
        moved: !1
      };
      return;
    }
    if (z) {
      if (c.type === "move") {
        if (ke += 1, z.mode === "history") {
          ke % 5 === 0 && Oe(c.x);
          return;
        }
        const m = c.x - z.x, x = c.y - z.y;
        Math.abs(m) + Math.abs(x) > 7 && (z.moved = !0), z.moved && ke % 5 === 0 && (i.value = z.rotY + m * 8e-3, n.value = Math.max(-1.35, Math.min(1.35, z.rotX + x * 8e-3)));
        return;
      }
      if (c.type === "up" || c.type === "cancel") {
        const m = c.x - z.x, x = c.y - z.y;
        z.mode === "history" ? (Oe(c.x), c.type === "up" && jt()) : z.moved && (i.value = z.rotY + m * 8e-3, n.value = Math.max(-1.35, Math.min(1.35, z.rotX + x * 8e-3))), c.type === "up" && z.nodeId && !z.moved && ue(z.nodeId), z = null;
      }
    }
  }
  function Ot() {
    const a = e.value, c = xe();
    return a ? a.nodes.map((g) => Pt(g, c.centerX, c.centerY)).sort((g, m) => g.scale - m.scale) : [];
  }
  function Ze() {
    const a = e.value, c = a?.nodes.find((g) => g.id === s.value);
    return !a || !c ? [] : a.edges.filter((g) => g.source === c.id || g.target === c.id).map((g) => {
      const m = g.source === c.id ? g.target : g.source;
      return a.nodes.find((x) => x.id === m) ?? null;
    }).filter((g) => g !== null).slice(0, 4);
  }
  function Tt(a) {
    const c = Ze()[a];
    c && ue(c.id);
  }
  function Ct() {
    const a = e.value?.nodes.find((c) => c.id === s.value);
    a && (j.App.navigate({ kind: "page", uuid: a.id }), r.value = `Opened ${a.title}.`);
  }
  function zt() {
    const a = e.value;
    if (!a) return;
    const c = /* @__PURE__ */ new Map(), g = [];
    for (const x of [...a.nodes].sort((y, k) => k.degree - y.degree || y.title.localeCompare(k.title))) {
      const y = c.get(x.cluster) ?? 0;
      if (!(y >= 2) && (c.set(x.cluster, y + 1), g.push(x), g.length >= 8))
        break;
    }
    if (!g.length) return;
    le = (le + 1) % g.length;
    const m = g[le];
    ue(m.id, !1), r.value = `Museum tour ${le + 1}/${g.length}: ${m.title} · ${m.degree} stargate roads.`;
  }
  async function $t() {
    try {
      await j.UI.exportSurfacePng("main", "knowledge-cosmos.png"), r.value = "PNG artifact export requested.";
    } catch (a) {
      r.value = `PNG export unavailable: ${Pe(a)}`;
    }
  }
  async function Bt() {
    try {
      await j.UI.exportSurfaceSvg("main", "knowledge-cosmos.svg"), r.value = "SVG artifact export requested.";
    } catch (a) {
      r.value = `SVG export unavailable: ${Pe(a)}`;
    }
  }
  await j.UI.popup(
    { key: "main", title: "Knowledge Cosmos", width: 1, height: 1, chrome: "frameless" },
    () => {
      G.value;
      const a = e.value, c = xe(), g = Ot();
      X = g;
      const m = new Map(g.map((u) => [u.id, u])), x = g.find((u) => u.id === s.value) ?? null, y = [];
      for (let u = 0; u < 24; u += 1) {
        const I = He(`star-${u}`), d = 24 + I % Math.max(120, c.worldWidth - 48), A = 16 + (I >>> 8) % Math.max(90, c.railY - 80);
        y.push(v.positioned({
          key: `star-${u}`,
          x: d,
          y: A,
          child: v.circle({ diameter: u % 5 === 0 ? 3 : 2, fill: u % 4 === 0 ? "#e0f2fe99" : "#94a3b866" })
        }));
      }
      if (y.push(v.path({
        key: "horizon-near",
        x: 0,
        y: 0,
        commands: [
          { type: "move", x: 0, y: c.railY - 42 },
          { type: "cubic", x1: Math.round(c.worldWidth * 0.25), y1: c.railY - 86, x2: Math.round(c.worldWidth * 0.55), y2: c.railY - 4, x: c.worldWidth, y: c.railY - 54 }
        ],
        stroke: "#164e6338",
        strokeWidth: 22
      })), y.push(v.path({
        key: "horizon-far",
        x: 0,
        y: 0,
        commands: [
          { type: "move", x: 0, y: c.railY - 76 },
          { type: "cubic", x1: Math.round(c.worldWidth * 0.32), y1: c.railY - 118, x2: Math.round(c.worldWidth * 0.62), y2: c.railY - 28, x: c.worldWidth, y: c.railY - 84 }
        ],
        stroke: "#312e8142",
        strokeWidth: 16
      })), a)
        for (const u of a.edges) {
          const I = m.get(u.source), d = m.get(u.target);
          if (!I || !d) continue;
          const A = x && (u.source === x.id || u.target === x.id), $ = (I.sx + d.sx) / 2, re = (I.sy + d.sy) / 2, Z = d.sx - I.sx, Te = d.sy - I.sy, Qe = Math.max(1, Math.sqrt(Z * Z + Te * Te)), et = A ? 42 : 25, tt = Math.round($ - Te / Qe * et), rt = Math.round(re + Z / Qe * et);
          y.push(v.path({
            key: `road-${u.source}-${u.target}`,
            x: 0,
            y: 0,
            commands: [
              { type: "move", x: Math.round(I.sx), y: Math.round(I.sy) },
              { type: "cubic", x1: tt, y1: rt, x2: tt, y2: rt, x: Math.round(d.sx), y: Math.round(d.sy) }
            ],
            stroke: A ? `${vr}dd` : mr,
            strokeWidth: A ? 2 : 1
          }));
        }
      const k = [...g].sort((u, I) => I.degree - u.degree || u.title.localeCompare(I.title)), p = [], P = (u, I, d, A) => p.some(
        ($) => u < $.x + $.width && u + d > $.x && I < $.y + $.height && I + A > $.y
      ), q = /* @__PURE__ */ new Set();
      for (const u of [...x ? [x] : [], ...k]) {
        if (q.size >= 8 || q.has(u.id) || u.scale <= 0.46) continue;
        const I = ee(u.title, 22), d = Math.round(u.sx + u.radius + 5), A = Math.round(u.sy - 8), $ = Math.max(34, I.length * (u.id === s.value ? 7 : 6) + 8);
        P(d, A, $, 15) || (p.push({ x: d, y: A, width: $, height: 15 }), q.add(u.id));
      }
      const O = new Set(k.slice(0, 6).map((u) => u.id));
      for (const u of g) {
        const I = u.id === s.value, d = x && !I && !a?.edges.some(
          (Z) => Z.source === x.id && Z.target === u.id || Z.target === x.id && Z.source === u.id
        ), A = d ? "55" : "ff", $ = Math.max(4, u.radius * 2 + (I ? 16 : 9));
        y.push(v.positioned({
          key: `halo-${u.id}`,
          x: Math.round(u.sx - $ / 2),
          y: Math.round(u.sy - $ / 2),
          child: v.circle({
            diameter: $,
            fill: `${u.journal ? fe : u.color}${d ? "18" : I ? "55" : "2e"}`,
            stroke: I ? ne : `${u.color}${d ? "30" : "77"}`,
            strokeWidth: I ? 2 : 1
          })
        })), u.journal && y.push(v.path({
          key: `comet-tail-${u.id}`,
          x: 0,
          y: 0,
          commands: [
            { type: "move", x: Math.round(u.sx - u.radius * 4), y: Math.round(u.sy + u.radius * 2) },
            { type: "line", x: Math.round(u.sx - 1), y: Math.round(u.sy + 1) }
          ],
          stroke: `${fe}${d ? "30" : "88"}`,
          strokeWidth: Math.max(1, Math.round(u.scale * 2))
        }));
        const re = Math.max(3, u.radius * 2);
        y.push(v.positioned({
          key: `landmark-${u.id}`,
          x: Math.round(u.sx - u.radius),
          y: Math.round(u.sy - u.radius),
          child: v.circle({
            diameter: re,
            fill: `${u.journal ? fe : u.color}${A}`,
            stroke: I ? ne : "#020617",
            strokeWidth: I ? 2 : 1
          })
        })), !u.journal && O.has(u.id) && y.push(v.positioned({
          key: `beacon-${u.id}`,
          x: Math.round(u.sx - 2),
          y: Math.round(u.sy - u.radius - 9),
          child: v.column({ width: 4, height: 8, background: I ? ne : "#e0f2fe", cornerRadius: 1 }, [])
        })), q.has(u.id) && u.scale > 0.46 && y.push(v.positioned({
          key: `label-${u.id}`,
          x: Math.round(u.sx + u.radius + 5),
          y: Math.round(u.sy - 8),
          child: v.text({ content: ee(u.title, 22), size: I ? 12 : 10, weight: I ? 760 : 560, color: I ? ne : d ? "#64748b" : K, lineHeight: 14 })
        }));
      }
      const h = c.railEnd - c.railStart, S = c.railStart + h * b.value;
      if (y.push(v.path({
        key: "history-rail",
        x: 0,
        y: 0,
        commands: [
          { type: "move", x: c.railStart, y: c.railY },
          { type: "line", x: c.railEnd, y: c.railY }
        ],
        stroke: "#475569",
        strokeWidth: 3
      })), a) {
        const u = a.nodes.filter((d) => d.journal).sort((d, A) => d.createdAt - A.createdAt), I = Math.max(1, a.maxTime - a.minTime);
        for (const d of u.slice(0, 9)) {
          const A = c.railStart + h * Math.max(0, Math.min(1, (d.createdAt - a.minTime) / I));
          y.push(v.positioned({
            key: `history-tick-${d.id}`,
            x: Math.round(A - 2),
            y: c.railY - 2,
            child: v.circle({ diameter: 4, fill: d.id === s.value ? ne : fe, stroke: dt, strokeWidth: 1 })
          }));
        }
      }
      y.push(v.positioned({
        key: "history-knob",
        x: Math.round(S - 7),
        y: c.railY - 7,
        child: v.circle({ diameter: 14, fill: ne, stroke: fe, strokeWidth: 2 })
      }));
      const C = a ? a.minTime + Math.max(1, a.maxTime - a.minTime) * b.value : 0;
      y.push(v.positioned({
        key: "history-caption",
        x: c.railStart,
        y: c.railY + 14,
        child: v.text({
          content: a ? `history comets · ${ht(C)} · release to travel` : "history comets",
          size: 11,
          weight: 650,
          color: K,
          lineHeight: 15
        })
      }));
      const T = a?.nodes.find((u) => u.id === s.value) ?? null, B = Ze(), R = N.value, D = v.column({ gap: 9, padding: 14, widthViewport: 0.23, background: gr, borderColor: pr, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        v.text({ content: "Knowledge Cosmos", size: 18, weight: 800, color: ft, lineHeight: 24 }),
        v.text({ content: r.value, size: 11, color: r.value.includes("failed") || r.value.includes("unavailable") ? "#fca5a5" : K, lineHeight: 15 }),
        v.row({ gap: 6, flexWrap: !0 }, [
          v.button({ label: t.value ? "Scanning…" : "Scan", variant: "primary", onPress: () => void Xe() }),
          v.button({ label: "Next hub", variant: "outline", onPress: zt }),
          v.button({
            label: "Reset orbit",
            variant: "outline",
            onPress: () => {
              n.value = -0.34, i.value = 0.52, l.value = null;
            }
          }),
          v.button({ label: "Close", variant: "ghost", onPress: () => void j.UI.setPopupVisible("main", !1) })
        ]),
        v.row({ gap: 6, flexWrap: !0 }, [
          v.button({ label: "PNG", variant: "outline", onPress: () => void $t() }),
          v.button({ label: "SVG", variant: "outline", onPress: () => void Bt() })
        ]),
        v.text({
          content: a ? `${a.nodes.length}/${a.totalPages} landmarks · ${a.edges.length}/${a.totalEdges} roads · drag to orbit · click to travel` : "No cosmos yet",
          size: 11,
          weight: 650,
          color: ft,
          lineHeight: 15
        }),
        v.text({ content: "MUSEUM GUIDE", size: 10, weight: 800, color: K }),
        v.text({ content: T ? ee(T.title, 34) : "Click a landmark in the cosmos.", size: 13, weight: 720, color: T ? T.color : K, lineHeight: 17 }),
        v.text({
          content: T ? `${T.cluster} realm · ${T.degree} roads · ${T.journal ? "history comet" : gt(T, "")}` : "Pages become landmarks; journals become comets.",
          size: 11,
          color: K,
          lineHeight: 15
        }),
        v.text({ content: H.value ? "The guide is listening…" : ee(R, 280), size: 11, color: "#c4b5fd", lineHeight: 16 }),
        v.text({ content: `voice: ${W.value}`, size: 10, color: K, lineHeight: 13 }),
        ...B.length ? [v.text({ content: "WALK A STARGATE ROAD", size: 10, weight: 800, color: K })] : [],
        ...B.map((u, I) => v.row({ gap: 7, cross: "center" }, [
          v.button({
            label: "Walk",
            variant: "outline",
            onPress: () => Tt(I)
          }),
          v.text({ content: `→ ${ee(u.title, 24)}`, size: 11, weight: 650, color: K, lineHeight: 15 })
        ])),
        v.button({ label: "Open page", variant: "primary", onPress: Ct })
      ]);
      return v.overlay([
        v.canvas({
          children: y,
          background: dt,
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          panEnabled: !1,
          onPointer: St
        }),
        v.align({ alignment: "top-trailing", child: v.column({ padding: 12 }, [v.scroll(D)]) })
      ]);
    }
  );
  async function Je() {
    const a = Y.width, c = Y.height;
    await Fe(), (Y.width !== a || Y.height !== c) && (G.value += 1), await j.UI.setPopupVisible("main", !0), e.value || await Xe();
  }
  await j.App.registerToolbarItem(
    { key: "knowledge-cosmos", label: "Open Knowledge Cosmos", icon: "library" },
    Je
  ), await j.App.registerCommandPalette(
    { key: "knowledge-cosmos-open", label: "Knowledge Cosmos: open museum" },
    Je
  ), j.App.onGraphChanged(() => {
    e.value && (r.value = "Graph changed. Scan again to terraform the latest cosmos.");
  });
});
export {
  qr as run
};
