const Qe = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class Y extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Ct = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new Y(e);
}
function W(e) {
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
    const w = W(l);
    return r += w, (w > 32768 || r > 65536) && o("Resource_limit"), l;
  }
  function s(l, w) {
    if ((++t > 4096 || w > 16 || (r += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || n.has(l)) && o("Invalid_request");
    const U = Array.isArray(l), R = Object.getPrototypeOf(l);
    (U ? R !== Array.prototype : R !== Object.prototype && R !== null) && o("Invalid_request"), n.add(l);
    try {
      const N = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(N).some((L) => typeof L != "string") && o("Invalid_request"), U)
        return l.length > 4096 && o("Resource_limit"), Object.keys(N).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (L, T) => {
          const K = N[String(T)];
          return (!K || !("value" in K)) && o("Invalid_request"), s(K.value, w + 1);
        });
      const V = /* @__PURE__ */ Object.create(null);
      for (const L of Object.keys(N)) {
        const T = N[L];
        "value" in T || o("Invalid_request"), T.value !== void 0 && (V[i(L)] = s(T.value, w + 1));
      }
      return V;
    } finally {
      n.delete(l);
    }
  }
  return s(e, 0);
}
function x(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return _(e), e.length || o("Invalid_request"), e;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function et(e) {
  if (e === void 0) return !1;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function $t(e) {
  typeof e != "string" && o("Invalid_request"), _(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function H(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function ft(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Oe(e) {
  const t = _(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function ye(e, t = !1) {
  const r = _(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    de(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function zt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Bt(e) {
  const t = _(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const w of Object.keys(s))
      (w === "uuid" || w === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(w) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const l = ye(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(l).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: X(s.content),
      properties: l,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function tt(e) {
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), ye("properties" in t ? t.properties : {});
}
function de(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), W(e) > 64 && o("Resource_limit"), e;
}
function X(e) {
  return typeof e != "string" && o("Invalid_request"), _(e);
}
function Et(e, t, r = !1) {
  if (e === void 0) return;
  const n = _(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function Ut(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Qe.length || t.some((r) => !Qe.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), H({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let re = null, se = null, ze = !1, ne = !1;
const oe = /* @__PURE__ */ new Set(), Be = [], he = [];
let Ee = 0;
function We(e) {
  return oe.add(e), Promise.prototype.then.call(
    e,
    () => oe.delete(e),
    () => oe.delete(e)
  ), e;
}
class Rt extends Promise {
  then(t, r) {
    return We(super.then(t, r));
  }
}
function f(e) {
  if (!re) return Promise.reject(new Y("Invalid_request"));
  const t = e(re).catch((r) => {
    throw typeof r == "string" && Ct.has(r) ? new Y(r) : r;
  });
  return We(t);
}
function Nt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new Y("Unsupported")) : ze ? e === void 0 ? Promise.resolve() : Promise.reject(new Y("Unsupported")) : new Rt(
    (t, r) => Be.push({ callback: e, resolve: t, reject: r })
  );
}
const Dt = 32, Wt = 8192, Ht = 2048;
let te = 0;
function Vt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(_(e));
  } catch (t) {
    if (t instanceof Y) return `<${t.code}>`;
    throw t;
  }
}
function Yt(e, t) {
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
function J(e, t) {
  if (he.length >= Dt) {
    te++;
    return;
  }
  const r = Yt(
    t.map(Vt).join(" "),
    Ht
  ), n = W(r);
  if (Ee + n > Wt) {
    te++;
    return;
  }
  Ee += n, he.push({ level: e, text: r });
}
function rt(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = _({ query: e, inputs: t });
  return f(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Lt(e) {
  const t = _(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return f((r) => r.querySimple(t));
}
const He = /* @__PURE__ */ new Map(), Se = /* @__PURE__ */ new Map(), qe = /* @__PURE__ */ new Map();
function Kt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Gt(e) {
  return f(
    (t) => t.allocateCallback(
      (r, n) => me(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function Xt(e, t, r) {
  const n = Kt(e);
  r.set(n, t);
  let i = Se.get(n);
  return i || (i = Gt((s) => {
    const l = He.get(n);
    if (l) return l(s);
  }), Se.set(n, i)), i;
}
function yt(e) {
  He.delete(e);
  const t = Se.get(e);
  return t ? (Se.delete(e), t) : null;
}
function ht(e) {
  e.length !== 0 && Promise.all(e).then((t) => f((r) => r.releaseCallbacks(t))).catch(
    (t) => J("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Ft(e, t) {
  const r = qe.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = yt(i);
      s && n.push(s);
    }
  ht(n);
}
function Zt(e, t) {
  const r = [];
  for (const n of [...qe.get(e) ?? []])
    if (!t.has(n)) {
      const i = yt(n);
      i && r.push(i);
    }
  for (const [n, i] of t) He.set(n, i);
  t.size === 0 ? qe.delete(e) : qe.set(e, new Set(t.keys())), ht(r);
}
async function Pe(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ge.has(e))
    return await Pe(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Xt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return W(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await Pe(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const l of Object.keys(e)) {
      W(l) > 128 && o("Resource_limit");
      const w = e[l];
      w !== void 0 && (s[l] = await Pe(w, t + 1, [...r, l], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Ve = /* @__PURE__ */ new Map();
let Ue = !1, Re = !1, Ne = !1;
function gt() {
  if (Ve.size !== 0) {
    if (!re) {
      Ne = !0;
      return;
    }
    Re = !0, !Ue && (Ue = !0, We(Promise.resolve().then(Jt)));
  }
}
async function Ye(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await Pe(await t(), 0, [e], r);
    await f((i) => i.setUiTree(e, n)), Zt(e, r);
  } catch (n) {
    throw Ft(e, r), n;
  }
}
async function Jt() {
  for (; Re; ) {
    Re = !1;
    for (const [e, t] of Ve)
      try {
        await Ye(e, t);
      } catch (r) {
        J("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Ue = !1;
}
const ge = /* @__PURE__ */ new WeakSet();
function Qt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, gt());
    }
  };
  return ge.add(r), r;
}
function Te(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), W(e) > 64 && o("Resource_limit"), e;
}
function B(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function j(e, t) {
  return Object.freeze({ type: e, ...t });
}
const v = H({
  text(e) {
    return typeof e == "string" ? j("text", { content: e }) : (B(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), j("text", e));
  },
  button(e) {
    return B(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), j("button", e);
  },
  input(e) {
    return B(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), j("text-input", e);
  },
  checkbox(e) {
    return B(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), j("checkbox", e);
  },
  link(e) {
    return B(e, ["label", "url"]), j("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? j("column", { children: e }) : (B(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), j("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? j("row", { children: e }) : (B(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ge.has(e.flexWrap) && o("Invalid_request"), j("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return j("grid", { columns: 1, children: e });
    B(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ge.has(r)) && o("Invalid_request"), j("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return B(e, ["diameter", "fill", "stroke", "strokeWidth"]), j("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return B(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), j("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? j("overlay", { children: e }) : (B(e, ["alignment", "children"]), j("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return B(e, ["alignment", "child"]), j("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return B(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), j("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ge.has(t)) && o("Invalid_request"), j("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return j("divider", {});
  },
  spacer(e) {
    return j("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return j("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? j("canvas", { children: e }) : (B(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), j("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return B(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return B(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return B(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), j("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return B(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), j("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return B(e, ["tex", "display", "color", "fontSize"]), j("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? j("rich-text", { runs: e }) : (B(e, ["runs"]), j("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return B(e, ["key", "group", "child"]), j("drop-target", e);
  },
  dragSource(e) {
    B(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return j("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return B(e, ["uuid", "editable"]), j("block", e);
  }
});
function ke(e, t, r) {
  if (!ne) return Promise.reject(new Y("Unsupported"));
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
      (l, w) => me(l, async () => (await r(w), []))
    )
  );
}
function nt(e) {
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
const fe = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, ot = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function F(e, t) {
  return typeof t != "function" && o("Invalid_request"), fe[e].push(t), ot[e] ? Promise.resolve() : f(
    (r) => r.subscribeEvent(
      e,
      (n, i) => me(n, async () => {
        const s = _(i);
        for (const l of fe[e]) await l(s);
        return [];
      })
    )
  ).then(
    () => {
      ot[e] = !0;
    },
    (r) => {
      const n = fe[e].indexOf(t);
      throw n >= 0 && fe[e].splice(n, 1), r;
    }
  );
}
const er = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], tr = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function it(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const w of Object.keys(r))
    ["url", "method", "headers", "body"].includes(w) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), W(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  er.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const w = Object.entries(r.headers);
    w.length > 32 && o("Resource_limit");
    const U = /* @__PURE__ */ new Set();
    for (const [R, N] of w) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(R) || W(R) > 64 || typeof N != "string" || /[\u0000-\u001f\u007f]/.test(N)) && o("Invalid_request"), W(N) > 2048 && o("Resource_limit");
      const V = R.toLowerCase();
      (tr.has(V) || U.has(V)) && o("Invalid_request"), U.add(V), s[R] = N;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), W(r.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (l.body = r.body), _(l);
}
function rr(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), H({
    status: r.status,
    headers: ft(r.headers),
    body: r.body
  });
}
const pe = /* @__PURE__ */ new Map();
let le = null;
function nr(e) {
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
async function or(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = pe.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: ft(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (pe.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (pe.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function ir() {
  if (!le) {
    const e = F(
      "network",
      (t) => or(t)
    );
    le = e, e.catch(() => {
      le === e && (le = null);
    });
  }
  return le;
}
function sr(e, t) {
  const r = _(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (W(r.key) > 64 || W(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function Ce(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = sr(e, t), i = n.key;
  await f((s) => s.registerSurface(n)), r !== void 0 && (await Ye(i, r), Ve.set(i, r));
}
function E(e, ...t) {
  const r = _([e, ...t]);
  return f((n) => n.graphSchema(r));
}
const we = /* @__PURE__ */ new Set();
function st(e) {
  typeof e != "function" && o("Invalid_request"), (!se?.grantedCapabilities.includes("graph_read") || !se.grantedCapabilities.includes("db_query")) && o("Permission_denied"), fe.db.length || F("db", async (r) => {
    for (const n of [...we])
      we.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return we.add(t), () => {
    we.delete(t);
  };
}
const M = H({
  ready: Nt,
  get baseInfo() {
    return se || o("Invalid_request"), se;
  },
  Editor: H({
    getAllTags: () => E("getAllTags"),
    getAllProperties: () => E("getAllProperties"),
    getTagsByName: (e) => E("getTagsByName", e),
    getTag: (e) => E("getTag", x(e)),
    getTagObjects: (e) => E("getTagObjects", x(e)),
    getProperty: (e) => E("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return E("createTag", e, n);
      const i = _(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), de(s.name);
      return E("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return E("upsertProperty", e, t, r);
    },
    removeProperty: (e) => E("removeProperty", e),
    addBlockTag(e, t) {
      return E("addBlockTag", x(e), x(t));
    },
    removeBlockTag(e, t) {
      return E("removeBlockTag", x(e), x(t));
    },
    addTagProperty(e, t) {
      return E("addTagProperty", x(e), x(t));
    },
    removeTagProperty(e, t) {
      return E("removeTagProperty", x(e), x(t));
    },
    addTagExtends(e, t) {
      return E("addTagExtends", x(e), x(t));
    },
    removeTagExtends(e, t) {
      return E("removeTagExtends", x(e), x(t));
    },
    setPropertyNodeTags(e, t) {
      return E("setPropertyNodeTags", x(e), t);
    },
    addPropertyValueChoices(e, t) {
      return E("addPropertyValueChoices", x(e), t.map(x));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return F("macro-render", e);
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
      const n = x(e), i = Bt(t), s = zt(r);
      return f((l) => l.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = x(e), i = X(t), s = tt(r);
      return f(
        (l) => l.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = x(e), i = X(t), s = tt(r);
      return f(
        (l) => l.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = x(e), n = ye(t, !0);
      return f((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = x(e), n = ye(t);
      return f((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = x(e), i = X(t), s = _(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: l = {}, ...w } = s, U = ye(l), R = Oe(w);
      return f(
        (N) => N.createBlockWithProperties(n, i, R, U)
      );
    },
    getCurrentPageBlocksTree() {
      return f((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return f((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = x(e), n = $t(t);
      return f((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = x(e);
      return f((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return f((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), f((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = x(e);
      return f((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = x(e);
      return f((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = x(e);
      return f((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = x(e), i = x(t), s = _(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([l, w]) => !["before", "children"].includes(l) || typeof w != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), f((l) => l.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = X(e), i = _(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = _(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, l] of Object.entries(i))
        s === "customUUID" ? (typeof l != "string" && o("Invalid_request"), Oe({ customUUID: l })) : s === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return f((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = x(e), n = X(t);
      return n.trim() || o("Invalid_request"), f((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = x(e);
      return f((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = x(e);
      return f((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = x(e);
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
      const r = et(t), n = x(e);
      return f(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      et(t) && o("Unsupported");
      const r = x(e);
      return f((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = x(e);
      return f((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = x(e), i = X(t), s = Oe(r);
      return f((l) => l.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = x(e), i = X(t), s = _(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const w of Object.keys(s))
        w === "schema" && o("Unsupported"), w !== "properties" && o("Invalid_request");
      const l = "properties" in s ? s.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [w, U] of Object.entries(l))
        de(w), U !== null && !["string", "number", "boolean"].includes(typeof U) && o("Unsupported");
      return f(
        (w) => w.updateBlock(
          n,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = x(e), s = de(t), l = _(r);
      if (l === null && o("Invalid_request"), Array.isArray(l) || n?.reset || n?.entityId) {
        const w = _(n ?? {});
        for (const [U, R] of Object.entries(w))
          (!["reset", "entityId"].includes(U) || typeof R != "boolean") && o("Invalid_request");
        return E(
          "assignProperty",
          i,
          s,
          Array.isArray(l) ? l : [l],
          w.reset ?? !1,
          w.entityId ?? !1
        );
      }
      return typeof l != "string" && typeof l != "number" && typeof l != "boolean" && o("Unsupported"), Et(n, ["reset", "entityId"], !0), f((w) => w.upsertBlockProperty(i, s, l));
    },
    removeBlockProperty(e, t) {
      const r = x(e), n = de(t);
      return f((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = x(e);
      return f((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ke("block-context-menu", e, t);
    }
  }),
  DB: H({
    onChanged: st,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), st(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((l) => l.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: rt,
    datascriptQuery: rt,
    querySimple: Lt
  }),
  state: Qt,
  ui: v,
  useSettingsSchema(e) {
    if (!ne) return Promise.reject(new Y("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = _(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return f((r) => r.useSettingsSchema(t));
  },
  Settings: H({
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
  Network: H({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = it(e);
      return rr(await f((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = it(e), n = nr(t);
      await ir();
      const i = _(await f((l) => l.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return pe.set(s, n), H({
        streamId: s,
        async cancel() {
          pe.delete(s), await f((l) => l.networkCancelStream(s));
        }
      });
    }
  }),
  UI: H({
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
      return Ce("panel", e, t);
    },
    async setTree(e, t) {
      const r = Te(e);
      await Ye(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ce("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ce("popup", e, t);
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
      const r = Te(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await f((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = Te(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await f((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return F("key", e);
    }
  }),
  App: H({
    navigate(e) {
      return f((t) => t.navigate(nt(e)));
    },
    openInSidebar(e) {
      return f((t) => t.openInSidebar(nt(e)));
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
      return ke("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ke("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ke("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return F("settings", e);
    },
    onThemeModeChanged(e) {
      return F("theme", e);
    },
    onGraphChanged(e) {
      return F("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return F("link-hover", e);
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
  Commands: H({
    registerEditorCommand(e, t) {
      if (!ne) return Promise.reject(new Y("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = _(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (W(r.key) > 64 || W(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return f(
        (i) => i.registerEditorCommand(
          n,
          (s) => me(s, async () => {
            const l = await t();
            return _(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: M });
Object.defineProperty(globalThis, "console", {
  value: H({
    log: (...e) => J("info", e),
    info: (...e) => J("info", e),
    warn: (...e) => J("warn", e),
    error: (...e) => J("error", e),
    debug: (...e) => J("debug", e)
  })
});
async function pt() {
  for (; ; ) {
    for (; oe.size; ) await Promise.allSettled([...oe]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), oe.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function me(e, t) {
  re && o("Invalid_request"), re = e;
  try {
    const r = await t();
    return Ne && (Ne = !1, gt()), await pt(), r;
  } finally {
    try {
      for (; he.length; ) {
        const r = he.shift();
        await f((n) => n.log(r.level, r.text));
      }
      if (te) {
        const r = te;
        te = 0, await f(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      he.length = 0, Ee = 0, te = 0, re = null;
    }
  }
}
async function kr(e) {
  if (ne && o("Invalid_request"), ze) return [];
  ne = !0;
  try {
    return await me(e, async () => {
      se = Ut(await f((r) => r.getPluginInfo())), ze = !0;
      const t = [];
      for (const r of Be.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(se);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await pt(), [];
    });
  } catch (t) {
    for (const r of Be.splice(0))
      r.reject(t);
    throw t;
  } finally {
    ne = !1;
  }
}
const ar = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]]`, cr = 48, lr = 96, xe = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#fb7185", "#22d3ee", "#c084fc", "#f97316"], at = "#020617", ur = "#0f172ae8", dr = "#334155", Ie = "#e2e8f0", Z = "#94a3b8", fr = "#2563eb88", ee = "#f8fafc", ue = "#f59e0b", yr = "#67e8f9";
function hr(e) {
  return (Array.isArray(e) ? e : []).filter(
    (t) => Array.isArray(t) && t.length >= 4 && t.every((r) => typeof r == "string")
  );
}
function ie(e, t = 28) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, Math.max(1, t - 1)).join("")}…` : e;
}
function De(e) {
  let t = 2166136261;
  for (let r = 0; r < e.length; r += 1)
    t ^= e.charCodeAt(r), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function gr(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0) ?? 0;
    t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function ct(e, t) {
  if (gr(e) <= t) return e;
  let r = 0, n = 0;
  for (const i of e) {
    const s = i.codePointAt(0) ?? 0, l = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + l > t) break;
    r += l, n += i.length;
  }
  return e.slice(0, n);
}
function _e(e) {
  const t = typeof e.createdAt == "number" && Number.isFinite(e.createdAt) ? e.createdAt : 0, r = typeof e.updatedAt == "number" && Number.isFinite(e.updatedAt) ? e.updatedAt : 0;
  return t > 1e9 ? t : r > 1e9 ? r : 0;
}
function pr(e) {
  const t = `${e.title ?? ""} ${e.name ?? ""}`;
  return e.type === "journal" || /\d{1,2}(st|nd|rd|th), \d{4}/i.test(t) || /^\d{4}[-_]\d{2}[-_]\d{2}/.test(t);
}
function mr(e) {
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
function Ae(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "unknown error");
}
function lt(e) {
  if (!e) return "unknown time";
  try {
    return new Date(e).toISOString().slice(0, 10);
  } catch {
    return "unknown time";
  }
}
function $e(e, t, r) {
  const n = e[t];
  return typeof n == "string" && n.trim() ? n.trim() : r;
}
function vr(e) {
  if (!/^http:\/\//i.test(e)) return !1;
  let r = e.slice(7).split(/[/?#]/)[0].split("@").pop() ?? "";
  return r.startsWith("[") ? r = r.slice(1, r.indexOf("]")) : (r.match(/:/g) ?? []).length === 1 && (r = r.slice(0, r.indexOf(":"))), r = r.toLowerCase(), !(r === "localhost" || r === "::1" || /^127(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(r));
}
function mt(e, t = [], r = 0) {
  for (const n of e) {
    const i = String(n.content ?? "").trim();
    i && t.push(`${"  ".repeat(Math.min(r, 3))}${i}`), Array.isArray(n.children) && mt(n.children, t, r + 1);
  }
  return t;
}
function br(e) {
  return e.replace(/^\s*(TODO|DOING|NOW|LATER|DONE)\s+/i, "").replace(/^[-*+]\s+/, "").replace(/[#>*`]/g, "").replace(/\s+/g, " ").trim();
}
function ut(e, t) {
  const r = `${e.title} ${e.cluster} ${t}`.toLowerCase();
  if (e.journal) return "amber time-comet trail";
  if (/code|software|plugin|system|engine/.test(r)) return "neon crystalline machinery";
  if (/people|person|team|human/.test(r)) return "warm harbor lights";
  if (/project|plan|roadmap|task/.test(r)) return "scaffolded citadel terraces";
  if (/idea|concept|knowledge|graph|note/.test(r)) return "aurora archive mist";
  const n = ["violet nebula reef", "blue starlit archipelago", "emerald floating garden", "copper desert observatory"];
  return n[De(e.id) % n.length];
}
function dt(e, t) {
  const r = t.map(br).filter((s) => s.length >= 8), n = r[0] ? ie(r[0], 128) : "my terrain is still mostly unwritten starlight", i = r[1] ? ` A quieter echo says: ${ie(r[1], 86)}` : "";
  return `“I am ${ie(e.title, 34)}, keeper of the ${e.cluster} realm. ${n}.${i}”`;
}
M.ready(async () => {
  await M.useSettingsSchema([
    { key: "baseUrl", type: "string", title: "OpenAI-compatible base URL", description: "Optional. Empty uses offline content-derived guide voices." },
    { key: "model", type: "string", title: "Model", default: "llama3.1" },
    { key: "apiKey", type: "string", title: "API key", description: "Optional for hosted providers; local Ollama can leave this empty." }
  ]);
  const e = M.state(null), t = M.state(!1), r = M.state("Scan the graph to terraform your knowledge cosmos."), n = M.state(-0.34), i = M.state(0.52), s = M.state(null), l = M.state(null), w = M.state(1), U = M.state("Select a landmark and its guide will speak from the page content."), R = M.state("offline echo"), N = M.state(!1), V = { width: 1280, height: 820 };
  let L = [], T = null, K = 0, ve = 0, ae = -1;
  async function vt() {
    try {
      const c = (await M.App.getHostInfo())?.viewport;
      typeof c?.width == "number" && c.width > 0 && (V.width = c.width), typeof c?.height == "number" && c.height > 0 && (V.height = c.height);
    } catch {
    }
  }
  function be() {
    const a = Math.max(760, Math.round(V.width * 0.9)), c = Math.max(280, Math.round(V.height * 0.78)), g = a < 980 ? 236 : 302, p = Math.max(420, a - g - 24);
    return {
      width: a,
      height: c,
      worldWidth: p,
      centerX: Math.round(p / 2),
      centerY: Math.round((c - 92) / 2 + 12),
      railY: c - 58,
      railStart: 42,
      railEnd: Math.max(160, p - 56)
    };
  }
  function bt(a, c) {
    const g = new Map(a.map((y) => [y.id, y])), p = /* @__PURE__ */ new Map();
    for (const y of c)
      p.has(y.source) || p.set(y.source, []), p.has(y.target) || p.set(y.target, []), p.get(y.source).push(y.target), p.get(y.target).push(y.source);
    for (let y = 0; y < 3; y += 1) {
      let q = !1;
      for (const $ of a) {
        const C = /* @__PURE__ */ new Map();
        for (const u of p.get($.id) ?? []) {
          const b = g.get(u);
          b && C.set(b.cluster, (C.get(b.cluster) ?? 0) + 1);
        }
        const z = [...C.entries()].sort((u, b) => b[1] - u[1] || u[0].localeCompare(b[0]))[0];
        z && z[1] >= 2 && z[0] !== $.cluster && ($.cluster = z[0], q = !0);
      }
      if (!q) break;
    }
    const I = /* @__PURE__ */ new Map();
    for (const y of a) I.set(y.cluster, (I.get(y.cluster) ?? 0) + 1);
    const h = [...I.entries()].sort((y, q) => q[1] - y[1] || y[0].localeCompare(q[0])).slice(0, 7).map(([y]) => y), k = new Set(h);
    for (const y of a)
      k.has(y.cluster) || (y.cluster = "deep field");
    const m = /* @__PURE__ */ new Map();
    for (const y of a) m.set(y.cluster, (m.get(y.cluster) ?? 0) + 1);
    const A = [...m.keys()].sort((y, q) => (m.get(q) ?? 0) - (m.get(y) ?? 0) || y.localeCompare(q)).map((y, q) => ({ key: y, color: xe[q % xe.length], count: m.get(y) ?? 0 })), O = new Map(A.map((y) => [y.key, y.color]));
    for (const y of a) y.color = O.get(y.cluster) ?? xe[0];
    return A;
  }
  function kt(a, c, g) {
    const p = /* @__PURE__ */ new Map();
    g.forEach((h, k) => {
      const m = k * 2.399963 + 0.4, S = g.length <= 1 ? 0 : k / (g.length - 1) * 2 - 1, A = Math.sqrt(Math.max(0, 1 - S * S));
      p.set(h.key, {
        x: Math.cos(m) * A * 220,
        y: S * 132,
        z: Math.sin(m) * A * 220
      });
    });
    for (const h of a) {
      const k = p.get(h.cluster) ?? { x: 0, y: 0, z: 0 }, m = De(h.id), S = m % 628 / 100, A = 24 + m % 71;
      h.x = k.x + Math.cos(S) * A, h.y = k.y + ((m >>> 8) % 91 - 45), h.z = k.z + Math.sin(S) * A, h.vx = 0, h.vy = 0, h.vz = 0;
    }
    const I = c.map((h) => [a.findIndex((k) => k.id === h.source), a.findIndex((k) => k.id === h.target)]).filter(([h, k]) => h >= 0 && k >= 0);
    for (let h = 0; h < 72; h += 1) {
      const k = 1 - h / 88;
      for (let m = 0; m < a.length; m += 1)
        for (let S = m + 1; S < a.length; S += 1) {
          const A = a[m], O = a[S];
          let y = A.x - O.x, q = A.y - O.y, $ = A.z - O.z, C = y * y + q * q + $ * $;
          C < 4 && (y = 1, q = 0.5, $ = 0.25, C = 4);
          const z = Math.sqrt(C), u = Math.min(8, 2250 / C * k), b = y / z * u, d = q / z * u, P = $ / z * u;
          A.vx += b, A.vy += d, A.vz += P, O.vx -= b, O.vy -= d, O.vz -= P;
        }
      for (const [m, S] of I) {
        const A = a[m], O = a[S], y = O.x - A.x, q = O.y - A.y, $ = O.z - A.z, C = Math.max(1, Math.sqrt(y * y + q * q + $ * $)), z = (C - 112) * 0.014 * k, u = y / C * z, b = q / C * z, d = $ / C * z;
        A.vx += u, A.vy += b, A.vz += d, O.vx -= u, O.vy -= b, O.vz -= d;
      }
      for (const m of a) {
        const S = p.get(m.cluster) ?? { x: 0, y: 0, z: 0 };
        m.vx += (S.x - m.x) * 6e-3 * k - m.x * 15e-4, m.vy += (S.y - m.y) * 6e-3 * k - m.y * 15e-4, m.vz += (S.z - m.z) * 6e-3 * k - m.z * 15e-4, m.x += m.vx * 0.58, m.y += m.vy * 0.58, m.z += m.vz * 0.58, m.vx *= 0.62, m.vy *= 0.62, m.vz *= 0.62;
      }
    }
  }
  async function wt(a) {
    const c = ++ve;
    N.value = !0, R.value = "gathering echoes", U.value = "The guide is listening to the page…";
    try {
      const g = await M.Editor.getPageBlocksTree(a.id), p = mt(Array.isArray(g) ? g : []).slice(0, 8), I = ct(p.join(`
`), 1800);
      let h = dt(a, p), k = "offline echo";
      const m = await M.Settings.all(), S = $e(m, "baseUrl", "").replace(/\/+$/, ""), A = $e(m, "model", "llama3.1"), O = $e(m, "apiKey", "");
      if (S && !vr(S))
        try {
          const y = await M.Network.fetch({
            url: `${S}/chat/completions`,
            method: "POST",
            headers: {
              "content-type": "application/json",
              ...O ? { authorization: `Bearer ${O}` } : {}
            },
            body: JSON.stringify({
              model: A,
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
Atmosphere: ${ut(a, I)}
Notes:
${I || "(no blocks)"}`
                }
              ]
            })
          });
          if (y.status >= 200 && y.status < 300) {
            const $ = JSON.parse(y.body).choices?.[0]?.message?.content;
            typeof $ == "string" && $.trim() && (h = ct($.trim(), 700), k = "AI guide");
          }
        } catch {
          k = "offline echo · AI unavailable";
        }
      else S && (k = "offline echo · insecure endpoint rejected");
      if (c !== ve) return;
      U.value = h, R.value = k;
    } catch (g) {
      if (c !== ve) return;
      U.value = dt(a, []), R.value = "offline echo", r.value = `Guide could not read this page: ${Ae(g)}`;
    } finally {
      c === ve && (N.value = !1);
    }
  }
  function ce(a, c = !0) {
    const g = e.value?.nodes.find((p) => p.id === a);
    g && (s.value = a, l.value = a, c && (r.value = `Traveled to ${g.title}. linked roads are bright; use a destination below to keep walking.`), wt(g));
  }
  async function Le() {
    if (!t.value) {
      t.value = !0, r.value = "Terraforming landmarks, stargate roads, and history comets…";
      try {
        await vt();
        const a = (await M.Editor.getAllPages()).filter((d) => d?.uuid && (d.title || d.name)), c = hr(await M.DB.q(ar)), g = new Set(a.map((d) => d.uuid)), p = /* @__PURE__ */ new Map(), I = /* @__PURE__ */ new Set(), h = [];
        for (const d of c) {
          const [, P, , D] = d;
          if (!g.has(P) || !g.has(D) || P === D) continue;
          const Q = P < D ? `${P}|${D}` : `${D}|${P}`;
          I.has(Q) || (I.add(Q), h.push({ source: P, target: D }), p.set(P, (p.get(P) ?? 0) + 1), p.set(D, (p.get(D) ?? 0) + 1));
        }
        const k = [...a].sort(
          (d, P) => (p.get(P.uuid) ?? 0) - (p.get(d.uuid) ?? 0) || _e(P) - _e(d) || String(d.title ?? d.name).localeCompare(String(P.title ?? P.name))
        ).slice(0, cr), m = new Set(k.map((d) => d.uuid)), S = h.filter((d) => m.has(d.source) && m.has(d.target)).slice(0, lr), A = /* @__PURE__ */ new Map();
        for (const d of S)
          A.set(d.source, (A.get(d.source) ?? 0) + 1), A.set(d.target, (A.get(d.target) ?? 0) + 1);
        const O = k.map(_e).filter((d) => d > 0).sort((d, P) => d - P), y = O[0] ?? 0, q = O[O.length - 1] ?? y, $ = y && q > y ? (q - y) / Math.max(1, k.length) : 864e5, C = k.map((d, P) => ({
          id: d.uuid,
          title: String(d.title ?? d.name ?? "Untitled"),
          cluster: mr(String(d.title ?? d.name ?? "notes")),
          color: xe[0],
          createdAt: _e(d) || (y ? y + P * $ : P * $),
          degree: A.get(d.uuid) ?? 0,
          journal: pr(d),
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0
        })), z = bt(C, S);
        kt(C, S, z);
        const u = C.map((d) => d.createdAt).sort((d, P) => d - P);
        e.value = {
          nodes: C,
          edges: S,
          totalPages: a.length,
          totalEdges: h.length,
          minTime: u[0] ?? 0,
          maxTime: u[u.length - 1] ?? 0,
          clusters: z
        }, ae = -1;
        const b = C.find((d) => d.degree > 0) ?? C[0];
        b && ce(b.id, !1), r.value = `Terraformed ${C.length}/${a.length} pages into ${z.length} realms. Drag space to orbit; click landmarks or walk their roads.`;
      } catch (a) {
        r.value = `Cosmos scan failed: ${Ae(a)}`;
      } finally {
        t.value = !1;
      }
    }
  }
  function xt() {
    const a = e.value?.nodes.find((c) => c.id === l.value);
    return a ? { x: a.x, y: a.y, z: a.z } : { x: 0, y: 0, z: 0 };
  }
  function It(a, c, g) {
    const p = xt(), I = a.x - p.x, h = a.y - p.y, k = a.z - p.z, m = Math.cos(i.value), S = Math.sin(i.value), A = Math.cos(n.value), O = Math.sin(n.value), y = I * m + k * S, q = -I * S + k * m, $ = h * A - q * O, C = h * O + q * A, z = Math.max(0.42, Math.min(1.42, 500 / (500 + C)));
    return {
      ...a,
      sx: c + y * z,
      sy: g + $ * z,
      scale: z,
      radius: Math.max(3, Math.round((a.journal ? 5.2 : 4.2 + Math.min(7, a.degree * 0.9)) * z))
    };
  }
  function _t(a, c) {
    let g = null, p = Number.POSITIVE_INFINITY;
    for (const I of L) {
      const h = Math.sqrt((I.sx - a) ** 2 + (I.sy - c) ** 2);
      h <= Math.max(17, I.radius + 7) && h < p && (g = I, p = h);
    }
    return g;
  }
  function je(a) {
    const c = be(), g = Math.max(0, Math.min(1, (a - c.railStart) / Math.max(1, c.railEnd - c.railStart)));
    Math.abs(g - w.value) > 4e-3 && (w.value = g);
  }
  function At() {
    const a = e.value;
    if (!a) return;
    const c = Math.max(1, a.maxTime - a.minTime), g = a.minTime + c * w.value, p = a.nodes.filter((k) => k.journal), h = [...p.length ? p : a.nodes].sort(
      (k, m) => Math.abs(k.createdAt - g) - Math.abs(m.createdAt - g) || k.title.localeCompare(m.title)
    )[0];
    h && (ce(h.id, !1), r.value = `History comet landed on ${h.title} · ${lt(h.createdAt)}.`);
  }
  function qt(a) {
    const c = a;
    if (typeof c.x != "number" || typeof c.y != "number") return;
    const g = be();
    if (c.type === "down") {
      K = 0;
      const p = _t(c.x, c.y);
      if (!p && c.y >= g.railY - 18) {
        T = { x: c.x, y: c.y, rotX: n.value, rotY: i.value, nodeId: null, mode: "history", moved: !0 }, je(c.x);
        return;
      }
      T = {
        x: c.x,
        y: c.y,
        rotX: n.value,
        rotY: i.value,
        nodeId: p?.id ?? null,
        mode: p ? "node" : "rotate",
        moved: !1
      };
      return;
    }
    if (T) {
      if (c.type === "move") {
        if (K += 1, T.mode === "history") {
          K % 5 === 0 && je(c.x);
          return;
        }
        const p = c.x - T.x, I = c.y - T.y;
        Math.abs(p) + Math.abs(I) > 7 && (T.moved = !0), T.moved && K % 5 === 0 && (i.value = T.rotY + p * 8e-3, n.value = Math.max(-1.35, Math.min(1.35, T.rotX + I * 8e-3)));
        return;
      }
      if (c.type === "up" || c.type === "cancel") {
        const p = c.x - T.x, I = c.y - T.y;
        T.mode === "history" ? (je(c.x), c.type === "up" && At()) : T.moved && (i.value = T.rotY + p * 8e-3, n.value = Math.max(-1.35, Math.min(1.35, T.rotX + I * 8e-3))), c.type === "up" && T.nodeId && !T.moved && ce(T.nodeId), T = null;
      }
    }
  }
  function Pt() {
    const a = e.value, c = be();
    return a ? a.nodes.map((g) => It(g, c.centerX, c.centerY)).sort((g, p) => g.scale - p.scale) : [];
  }
  function Ke() {
    const a = e.value, c = a?.nodes.find((g) => g.id === s.value);
    return !a || !c ? [] : a.edges.filter((g) => g.source === c.id || g.target === c.id).map((g) => {
      const p = g.source === c.id ? g.target : g.source;
      return a.nodes.find((I) => I.id === p) ?? null;
    }).filter((g) => g !== null).slice(0, 4);
  }
  function St(a) {
    const c = Ke()[a];
    c && ce(c.id);
  }
  function jt() {
    const a = e.value?.nodes.find((c) => c.id === s.value);
    a && (M.App.navigate({ kind: "page", uuid: a.id }), r.value = `Opened ${a.title}.`);
  }
  function Mt() {
    const a = e.value;
    if (!a) return;
    const c = /* @__PURE__ */ new Map(), g = [];
    for (const I of [...a.nodes].sort((h, k) => k.degree - h.degree || h.title.localeCompare(k.title))) {
      const h = c.get(I.cluster) ?? 0;
      if (!(h >= 2) && (c.set(I.cluster, h + 1), g.push(I), g.length >= 8))
        break;
    }
    if (!g.length) return;
    ae = (ae + 1) % g.length;
    const p = g[ae];
    ce(p.id, !1), r.value = `Museum tour ${ae + 1}/${g.length}: ${p.title} · ${p.degree} stargate roads.`;
  }
  async function Ot() {
    try {
      await M.UI.exportSurfacePng("main", "knowledge-cosmos.png"), r.value = "PNG artifact export requested.";
    } catch (a) {
      r.value = `PNG export unavailable: ${Ae(a)}`;
    }
  }
  async function Tt() {
    try {
      await M.UI.exportSurfaceSvg("main", "knowledge-cosmos.svg"), r.value = "SVG artifact export requested.";
    } catch (a) {
      r.value = `SVG export unavailable: ${Ae(a)}`;
    }
  }
  await M.UI.popup(
    { key: "main", title: "Knowledge Cosmos", width: 0.92, height: 0.86, chrome: "framed" },
    () => {
      const a = e.value, c = be(), g = Pt();
      L = g;
      const p = new Map(g.map((u) => [u.id, u])), I = g.find((u) => u.id === s.value) ?? null, h = [];
      for (let u = 0; u < 24; u += 1) {
        const b = De(`star-${u}`), d = 24 + b % Math.max(120, c.worldWidth - 48), P = 16 + (b >>> 8) % Math.max(90, c.railY - 80);
        h.push(v.positioned({
          key: `star-${u}`,
          x: d,
          y: P,
          child: v.circle({ diameter: u % 5 === 0 ? 3 : 2, fill: u % 4 === 0 ? "#e0f2fe99" : "#94a3b866" })
        }));
      }
      if (h.push(v.path({
        key: "horizon-near",
        x: 0,
        y: 0,
        commands: [
          { type: "move", x: 0, y: c.railY - 42 },
          { type: "cubic", x1: Math.round(c.worldWidth * 0.25), y1: c.railY - 86, x2: Math.round(c.worldWidth * 0.55), y2: c.railY - 4, x: c.worldWidth, y: c.railY - 54 }
        ],
        stroke: "#164e6338",
        strokeWidth: 22
      })), h.push(v.path({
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
          const b = p.get(u.source), d = p.get(u.target);
          if (!b || !d) continue;
          const P = I && (u.source === I.id || u.target === I.id), D = (b.sx + d.sx) / 2, Q = (b.sy + d.sy) / 2, G = d.sx - b.sx, Me = d.sy - b.sy, Xe = Math.max(1, Math.sqrt(G * G + Me * Me)), Fe = P ? 42 : 25, Ze = Math.round(D - Me / Xe * Fe), Je = Math.round(Q + G / Xe * Fe);
          h.push(v.path({
            key: `road-${u.source}-${u.target}`,
            x: 0,
            y: 0,
            commands: [
              { type: "move", x: Math.round(b.sx), y: Math.round(b.sy) },
              { type: "cubic", x1: Ze, y1: Je, x2: Ze, y2: Je, x: Math.round(d.sx), y: Math.round(d.sy) }
            ],
            stroke: P ? `${yr}dd` : fr,
            strokeWidth: P ? 2 : 1
          }));
        }
      const k = [...g].sort((u, b) => b.degree - u.degree || u.title.localeCompare(b.title)).slice(0, 8), m = new Set(k.map((u) => u.id));
      I && m.add(I.id);
      const S = new Set(k.slice(0, 6).map((u) => u.id));
      for (const u of g) {
        const b = u.id === s.value, d = I && !b && !a?.edges.some(
          (G) => G.source === I.id && G.target === u.id || G.target === I.id && G.source === u.id
        ), P = d ? "55" : "ff", D = Math.max(4, u.radius * 2 + (b ? 16 : 9));
        h.push(v.positioned({
          key: `halo-${u.id}`,
          x: Math.round(u.sx - D / 2),
          y: Math.round(u.sy - D / 2),
          child: v.circle({
            diameter: D,
            fill: `${u.journal ? ue : u.color}${d ? "18" : b ? "55" : "2e"}`,
            stroke: b ? ee : `${u.color}${d ? "30" : "77"}`,
            strokeWidth: b ? 2 : 1
          })
        })), u.journal && h.push(v.path({
          key: `comet-tail-${u.id}`,
          x: 0,
          y: 0,
          commands: [
            { type: "move", x: Math.round(u.sx - u.radius * 4), y: Math.round(u.sy + u.radius * 2) },
            { type: "line", x: Math.round(u.sx - 1), y: Math.round(u.sy + 1) }
          ],
          stroke: `${ue}${d ? "30" : "88"}`,
          strokeWidth: Math.max(1, Math.round(u.scale * 2))
        }));
        const Q = Math.max(3, u.radius * 2);
        h.push(v.positioned({
          key: `landmark-${u.id}`,
          x: Math.round(u.sx - u.radius),
          y: Math.round(u.sy - u.radius),
          child: v.circle({
            diameter: Q,
            fill: `${u.journal ? ue : u.color}${P}`,
            stroke: b ? ee : "#020617",
            strokeWidth: b ? 2 : 1
          })
        })), !u.journal && S.has(u.id) && h.push(v.positioned({
          key: `beacon-${u.id}`,
          x: Math.round(u.sx - 2),
          y: Math.round(u.sy - u.radius - 9),
          child: v.column({ width: 4, height: 8, background: b ? ee : "#e0f2fe", cornerRadius: 1 }, [])
        })), m.has(u.id) && u.scale > 0.46 && h.push(v.positioned({
          key: `label-${u.id}`,
          x: Math.round(u.sx + u.radius + 5),
          y: Math.round(u.sy - 8),
          child: v.text({ content: ie(u.title, 22), size: b ? 12 : 10, weight: b ? 760 : 560, color: b ? ee : d ? "#64748b" : Z, lineHeight: 14 })
        }));
      }
      const A = c.railEnd - c.railStart, O = c.railStart + A * w.value;
      if (h.push(v.path({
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
        const u = a.nodes.filter((d) => d.journal).sort((d, P) => d.createdAt - P.createdAt), b = Math.max(1, a.maxTime - a.minTime);
        for (const d of u.slice(0, 9)) {
          const P = c.railStart + A * Math.max(0, Math.min(1, (d.createdAt - a.minTime) / b));
          h.push(v.positioned({
            key: `history-tick-${d.id}`,
            x: Math.round(P - 2),
            y: c.railY - 2,
            child: v.circle({ diameter: 4, fill: d.id === s.value ? ee : ue, stroke: at, strokeWidth: 1 })
          }));
        }
      }
      h.push(v.positioned({
        key: "history-knob",
        x: Math.round(O - 7),
        y: c.railY - 7,
        child: v.circle({ diameter: 14, fill: ee, stroke: ue, strokeWidth: 2 })
      }));
      const y = a ? a.minTime + Math.max(1, a.maxTime - a.minTime) * w.value : 0;
      h.push(v.positioned({
        key: "history-caption",
        x: c.railStart,
        y: c.railY + 14,
        child: v.text({
          content: a ? `history comets · ${lt(y)} · release to travel` : "history comets",
          size: 11,
          weight: 650,
          color: Z,
          lineHeight: 15
        })
      }));
      const q = a?.nodes.find((u) => u.id === s.value) ?? null, $ = Ke(), C = U.value, z = v.column({ gap: 8, padding: 12, widthViewport: 0.23, background: ur, borderColor: dr, borderWidth: 1, cornerRadius: 12 }, [
        v.text({ content: "Knowledge Cosmos", size: 18, weight: 800, color: Ie, lineHeight: 24 }),
        v.text({ content: r.value, size: 11, color: r.value.includes("failed") || r.value.includes("unavailable") ? "#fca5a5" : Z, lineHeight: 15 }),
        v.row({ gap: 6, flexWrap: !0 }, [
          v.button({ label: t.value ? "Scanning…" : "Scan", variant: "primary", onPress: () => void Le() }),
          v.button({ label: "Next hub", variant: "outline", onPress: Mt }),
          v.button({
            label: "Reset orbit",
            variant: "outline",
            onPress: () => {
              n.value = -0.34, i.value = 0.52, l.value = null;
            }
          }),
          v.button({ label: "Close", variant: "outline", onPress: () => void M.UI.setPopupVisible("main", !1) })
        ]),
        v.row({ gap: 6, flexWrap: !0 }, [
          v.button({ label: "PNG", variant: "outline", onPress: () => void Ot() }),
          v.button({ label: "SVG", variant: "outline", onPress: () => void Tt() })
        ]),
        v.text({
          content: a ? `${a.nodes.length}/${a.totalPages} landmarks · ${a.edges.length}/${a.totalEdges} roads · drag to orbit · click to travel` : "No cosmos yet",
          size: 11,
          weight: 650,
          color: Ie,
          lineHeight: 15
        }),
        v.text({ content: "Museum guide", size: 12, weight: 800, color: Ie }),
        v.text({ content: q ? ie(q.title, 34) : "Click a landmark in the cosmos.", size: 13, weight: 720, color: q ? q.color : Z, lineHeight: 17 }),
        v.text({
          content: q ? `${q.cluster} realm · ${q.degree} roads · ${q.journal ? "history comet" : ut(q, "")}` : "Pages become landmarks; journals become comets.",
          size: 11,
          color: Z,
          lineHeight: 15
        }),
        v.text({ content: N.value ? "The guide is listening…" : C, size: 11, color: "#c4b5fd", lineHeight: 16 }),
        v.text({ content: `voice: ${R.value}`, size: 10, color: Z, lineHeight: 13 }),
        ...$.length ? [v.text({ content: "Walk a stargate road", size: 12, weight: 800, color: Ie })] : [],
        ...$.map((u, b) => v.row({ gap: 7, cross: "center" }, [
          v.button({
            label: "Walk",
            variant: "outline",
            onPress: () => St(b)
          }),
          v.text({ content: `→ ${ie(u.title, 24)}`, size: 11, weight: 650, color: Z, lineHeight: 15 })
        ])),
        v.button({ label: "Open page", variant: "primary", onPress: jt })
      ]);
      return v.overlay([
        v.canvas({
          children: h,
          background: at,
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          panEnabled: !1,
          onPointer: qt
        }),
        v.align({ alignment: "top-trailing", child: v.column({ padding: 10 }, [z]) })
      ]);
    }
  );
  async function Ge() {
    await M.UI.setPopupVisible("main", !0), e.value || await Le();
  }
  await M.App.registerToolbarItem(
    { key: "knowledge-cosmos", label: "Open Knowledge Cosmos", icon: "library" },
    Ge
  ), await M.App.registerCommandPalette(
    { key: "knowledge-cosmos-open", label: "Knowledge Cosmos: open museum" },
    Ge
  ), M.App.onGraphChanged(() => {
    e.value && (r.value = "Graph changed. Scan again to terraform the latest cosmos.");
  });
});
export {
  kr as run
};
