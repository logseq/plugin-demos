const dt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class J extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Wt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new J(e);
}
function W(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function _(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(l) {
    const b = W(l);
    return n += b, (b > 32768 || n > 65536) && o("Resource_limit"), l;
  }
  function s(l, b) {
    if ((++t > 4096 || b > 16 || (n += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || r.has(l)) && o("Invalid_request");
    const x = Array.isArray(l), P = Object.getPrototypeOf(l);
    (x ? P !== Array.prototype : P !== Object.prototype && P !== null) && o("Invalid_request"), r.add(l);
    try {
      const w = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(w).some((C) => typeof C != "string") && o("Invalid_request"), x)
        return l.length > 4096 && o("Resource_limit"), Object.keys(w).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (C, j) => {
          const Y = w[String(j)];
          return (!Y || !("value" in Y)) && o("Invalid_request"), s(Y.value, b + 1);
        });
      const B = /* @__PURE__ */ Object.create(null);
      for (const C of Object.keys(w)) {
        const j = w[C];
        "value" in j || o("Invalid_request"), j.value !== void 0 && (B[i(C)] = s(j.value, b + 1));
      }
      return B;
    } finally {
      r.delete(l);
    }
  }
  return s(e, 0);
}
function v(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return _(e), e.length || o("Invalid_request"), e;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function gt(e) {
  if (e === void 0) return !1;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Gt(e) {
  typeof e != "string" && o("Invalid_request"), _(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function X(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Pt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Le(e) {
  const t = _(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function _e(e, t = !1) {
  const n = _(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    we(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function Ft(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Xt(e) {
  const t = _(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const b of Object.keys(s))
      (b === "uuid" || b === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(b) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const l = _e(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(l).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: te(s.content),
      properties: l,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function ht(e) {
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), _e("properties" in t ? t.properties : {});
}
function we(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), W(e) > 64 && o("Resource_limit"), e;
}
function te(e) {
  return typeof e != "string" && o("Invalid_request"), _(e);
}
function Yt(e, t, n = !1) {
  if (e === void 0) return;
  const r = _(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function Kt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > dt.length || t.some((n) => !dt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), X({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let ge = null, pe = null, Fe = !1, he = !1;
const ye = /* @__PURE__ */ new Set(), Xe = [], Ie = [];
let Ye = 0;
function Je(e) {
  return ye.add(e), Promise.prototype.then.call(
    e,
    () => ye.delete(e),
    () => ye.delete(e)
  ), e;
}
class Zt extends Promise {
  then(t, n) {
    return Je(super.then(t, n));
  }
}
function g(e) {
  if (!ge) return Promise.reject(new J("Invalid_request"));
  const t = e(ge).catch((n) => {
    throw typeof n == "string" && Wt.has(n) ? new J(n) : n;
  });
  return Je(t);
}
function Qt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new J("Unsupported")) : Fe ? e === void 0 ? Promise.resolve() : Promise.reject(new J("Unsupported")) : new Zt(
    (t, n) => Xe.push({ callback: e, resolve: t, reject: n })
  );
}
const Jt = 32, en = 8192, tn = 2048;
let ue = 0;
function nn(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(_(e));
  } catch (t) {
    if (t instanceof J) return `<${t.code}>`;
    throw t;
  }
}
function rn(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const l = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + l > t) break;
    r += i, n += l;
  }
  return r;
}
function re(e, t) {
  if (Ie.length >= Jt) {
    ue++;
    return;
  }
  const n = rn(
    t.map(nn).join(" "),
    tn
  ), r = W(n);
  if (Ye + r > en) {
    ue++;
    return;
  }
  Ye += r, Ie.push({ level: e, text: n });
}
function yt(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = _({ query: e, inputs: t });
  return g(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function on(e) {
  const t = _(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return g((n) => n.querySimple(t));
}
const et = /* @__PURE__ */ new Map(), ze = /* @__PURE__ */ new Map(), Be = /* @__PURE__ */ new Map();
function sn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function an(e) {
  return g(
    (t) => t.allocateCallback(
      (n, r) => Pe(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function cn(e, t, n) {
  const r = sn(e);
  n.set(r, t);
  let i = ze.get(r);
  return i || (i = an((s) => {
    const l = et.get(r);
    if (l) return l(s);
  }), ze.set(r, i)), i;
}
function xt(e) {
  et.delete(e);
  const t = ze.get(e);
  return t ? (ze.delete(e), t) : null;
}
function St(e) {
  e.length !== 0 && Promise.all(e).then((t) => g((n) => n.releaseCallbacks(t))).catch(
    (t) => re("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function ln(e, t) {
  const n = Be.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = xt(i);
      s && r.push(s);
    }
  St(r);
}
function un(e, t) {
  const n = [];
  for (const r of [...Be.get(e) ?? []])
    if (!t.has(r)) {
      const i = xt(r);
      i && n.push(i);
    }
  for (const [r, i] of t) et.set(r, i);
  t.size === 0 ? Be.delete(e) : Be.set(e, new Set(t.keys())), St(n);
}
async function Re(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Ae.has(e))
    return await Re(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await cn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return W(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await Re(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const l of Object.keys(e)) {
      W(l) > 128 && o("Resource_limit");
      const b = e[l];
      b !== void 0 && (s[l] = await Re(b, t + 1, [...n, l], r));
    }
    return s;
  }
  o("Invalid_request");
}
const tt = /* @__PURE__ */ new Map();
let Ke = !1, Ze = !1, Qe = !1;
function jt() {
  if (tt.size !== 0) {
    if (!ge) {
      Qe = !0;
      return;
    }
    Ze = !0, !Ke && (Ke = !0, Je(Promise.resolve().then(fn)));
  }
}
async function nt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Re(await t(), 0, [e], n);
    await g((i) => i.setUiTree(e, r)), un(e, n);
  } catch (r) {
    throw ln(e, n), r;
  }
}
async function fn() {
  for (; Ze; ) {
    Ze = !1;
    for (const [e, t] of tt)
      try {
        await nt(e, t);
      } catch (n) {
        re("error", [n instanceof Error ? n : String(n)]);
      }
  }
  Ke = !1;
}
const Ae = /* @__PURE__ */ new WeakSet();
function dn(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, jt());
    }
  };
  return Ae.add(n), n;
}
function Ve(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), W(e) > 64 && o("Resource_limit"), e;
}
function O(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function q(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = X({
  text(e) {
    return typeof e == "string" ? q("text", { content: e }) : (O(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), q("text", e));
  },
  button(e) {
    return O(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), q("button", e);
  },
  input(e) {
    return O(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), q("text-input", e);
  },
  checkbox(e) {
    return O(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), q("checkbox", e);
  },
  link(e) {
    return O(e, ["label", "url"]), q("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? q("column", { children: e }) : (O(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), q("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? q("row", { children: e }) : (O(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Ae.has(e.flexWrap) && o("Invalid_request"), q("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return q("grid", { columns: 1, children: e });
    O(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Ae.has(n)) && o("Invalid_request"), q("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return O(e, ["diameter", "fill", "stroke", "strokeWidth"]), q("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return O(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), q("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? q("overlay", { children: e }) : (O(e, ["alignment", "children"]), q("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return O(e, ["alignment", "child"]), q("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return O(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), q("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Ae.has(t)) && o("Invalid_request"), q("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return q("divider", {});
  },
  spacer(e) {
    return q("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return q("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? q("canvas", { children: e }) : (O(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), q("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return O(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return O(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return O(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), q("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return O(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), q("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return O(e, ["tex", "display", "color", "fontSize"]), q("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? q("rich-text", { runs: e }) : (O(e, ["runs"]), q("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return O(e, ["key", "group", "child"]), q("drop-target", e);
  },
  dragSource(e) {
    O(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return q("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return O(e, ["uuid", "editable"]), q("block", e);
  }
});
function Ce(e, t, n) {
  if (!he) return Promise.reject(new J("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = _(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), g(
    (s) => s.registerChrome(
      _(i),
      (l, b) => Pe(l, async () => (await n(b), []))
    )
  );
}
function pt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t.kind, r = Object.keys(t);
  if (n === "page") {
    const i = t.title, s = t.uuid;
    if (typeof i == "string" && i.length > 0 && r.length === 2)
      return { kind: n, title: i };
    if (typeof s == "string" && r.length === 2) return { kind: n, uuid: s };
    o("Invalid_request");
  }
  if (n === "block") {
    const i = t.uuid;
    if (typeof i == "string" && r.length === 2) return { kind: n, uuid: i };
    o("Invalid_request");
  }
  if (n === "journal") {
    const i = t.date;
    if (typeof i == "string" && r.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(i))
      return { kind: n, date: i };
    o("Invalid_request");
  }
  o("Invalid_request");
}
const ke = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, bt = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function ne(e, t) {
  return typeof t != "function" && o("Invalid_request"), ke[e].push(t), bt[e] ? Promise.resolve() : g(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Pe(r, async () => {
        const s = _(i);
        for (const l of ke[e]) await l(s);
        return [];
      })
    )
  ).then(
    () => {
      bt[e] = !0;
    },
    (n) => {
      const r = ke[e].indexOf(t);
      throw r >= 0 && ke[e].splice(r, 1), n;
    }
  );
}
const gn = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], hn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function mt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const b of Object.keys(n))
    ["url", "method", "headers", "body"].includes(b) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), W(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  gn.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const b = Object.entries(n.headers);
    b.length > 32 && o("Resource_limit");
    const x = /* @__PURE__ */ new Set();
    for (const [P, w] of b) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(P) || W(P) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), W(w) > 2048 && o("Resource_limit");
      const B = P.toLowerCase();
      (hn.has(B) || x.has(B)) && o("Invalid_request"), x.add(B), s[P] = w;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), W(n.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (l.body = n.body), _(l);
}
function yn(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), X({
    status: n.status,
    headers: Pt(n.headers),
    body: n.body
  });
}
const qe = /* @__PURE__ */ new Map();
let me = null;
function pn(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request");
  const t = e, n = {};
  for (const r of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(r) || o("Invalid_request");
    const i = t[r];
    typeof i != "function" && o("Invalid_request"), r === "onResponse" ? n.onResponse = i : r === "onChunk" ? n.onChunk = i : r === "onDone" ? n.onDone = i : n.onError = i;
  }
  return n;
}
async function bn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = qe.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Pt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (qe.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (qe.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function mn() {
  if (!me) {
    const e = ne(
      "network",
      (t) => bn(t)
    );
    me = e, e.catch(() => {
      me === e && (me = null);
    });
  }
  return me;
}
function vn(e, t) {
  const n = _(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (W(n.key) > 64 || W(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function We(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = vn(e, t), i = r.key;
  await g((s) => s.registerSurface(r)), n !== void 0 && (await nt(i, n), tt.set(i, n));
}
function M(e, ...t) {
  const n = _([e, ...t]);
  return g((r) => r.graphSchema(n));
}
const Oe = /* @__PURE__ */ new Set();
function vt(e) {
  typeof e != "function" && o("Invalid_request"), (!pe?.grantedCapabilities.includes("graph_read") || !pe.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ke.db.length || ne("db", async (n) => {
    for (const r of [...Oe])
      Oe.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Oe.add(t), () => {
    Oe.delete(t);
  };
}
const S = X({
  ready: Qt,
  get baseInfo() {
    return pe || o("Invalid_request"), pe;
  },
  Editor: X({
    getAllTags: () => M("getAllTags"),
    getAllProperties: () => M("getAllProperties"),
    getTagsByName: (e) => M("getTagsByName", e),
    getTag: (e) => M("getTag", v(e)),
    getTagObjects: (e) => M("getTagObjects", v(e)),
    getProperty: (e) => M("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return M("createTag", e, r);
      const i = _(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), we(s.name);
      return M("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return M("upsertProperty", e, t, n);
    },
    removeProperty: (e) => M("removeProperty", e),
    addBlockTag(e, t) {
      return M("addBlockTag", v(e), v(t));
    },
    removeBlockTag(e, t) {
      return M("removeBlockTag", v(e), v(t));
    },
    addTagProperty(e, t) {
      return M("addTagProperty", v(e), v(t));
    },
    removeTagProperty(e, t) {
      return M("removeTagProperty", v(e), v(t));
    },
    addTagExtends(e, t) {
      return M("addTagExtends", v(e), v(t));
    },
    removeTagExtends(e, t) {
      return M("removeTagExtends", v(e), v(t));
    },
    setPropertyNodeTags(e, t) {
      return M("setPropertyNodeTags", v(e), t);
    },
    addPropertyValueChoices(e, t) {
      return M("addPropertyValueChoices", v(e), t.map(v));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return ne("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await g((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = v(e), i = Xt(t), s = Ft(n);
      return g((l) => l.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = v(e), i = te(t), s = ht(n);
      return g(
        (l) => l.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = v(e), i = te(t), s = ht(n);
      return g(
        (l) => l.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = v(e), r = _e(t, !0);
      return g((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = v(e), r = _e(t);
      return g((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = v(e), i = te(t), s = _(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: l = {}, ...b } = s, x = _e(l), P = Le(b);
      return g(
        (w) => w.createBlockWithProperties(r, i, P, x)
      );
    },
    getCurrentPageBlocksTree() {
      return g((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return g((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = v(e), r = Gt(t);
      return g((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = v(e);
      return g((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return g((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), g((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = v(e);
      return g((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = v(e);
      return g((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = v(e);
      return g((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = v(e), i = v(t), s = _(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([l, b]) => !["before", "children"].includes(l) || typeof b != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), g((l) => l.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = te(e), i = _(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = _(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, l] of Object.entries(i))
        s === "customUUID" ? (typeof l != "string" && o("Invalid_request"), Le({ customUUID: l })) : s === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return g((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = v(e), r = te(t);
      return r.trim() || o("Invalid_request"), g((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = v(e);
      return g((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = v(e);
      return g((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = v(e);
      return g((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await g((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await g((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => g((e) => e.getCurrentBlock()),
    getCurrentPage: () => g((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = gt(t), r = v(e);
      return g(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      gt(t) && o("Unsupported");
      const n = v(e);
      return g((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = v(e);
      return g((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = v(e), i = te(t), s = Le(n);
      return g((l) => l.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = v(e), i = te(t), s = _(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const b of Object.keys(s))
        b === "schema" && o("Unsupported"), b !== "properties" && o("Invalid_request");
      const l = "properties" in s ? s.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [b, x] of Object.entries(l))
        we(b), x !== null && !["string", "number", "boolean"].includes(typeof x) && o("Unsupported");
      return g(
        (b) => b.updateBlock(
          r,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = v(e), s = we(t), l = _(n);
      if (l === null && o("Invalid_request"), Array.isArray(l) || r?.reset || r?.entityId) {
        const b = _(r ?? {});
        for (const [x, P] of Object.entries(b))
          (!["reset", "entityId"].includes(x) || typeof P != "boolean") && o("Invalid_request");
        return M(
          "assignProperty",
          i,
          s,
          Array.isArray(l) ? l : [l],
          b.reset ?? !1,
          b.entityId ?? !1
        );
      }
      return typeof l != "string" && typeof l != "number" && typeof l != "boolean" && o("Unsupported"), Yt(r, ["reset", "entityId"], !0), g((b) => b.upsertBlockProperty(i, s, l));
    },
    removeBlockProperty(e, t) {
      const n = v(e), r = we(t);
      return g((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = v(e);
      return g((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Ce("block-context-menu", e, t);
    }
  }),
  DB: X({
    onChanged: vt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), vt(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((l) => l.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: yt,
    datascriptQuery: yt,
    querySimple: on
  }),
  state: dn,
  ui: y,
  useSettingsSchema(e) {
    if (!he) return Promise.reject(new J("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = _(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return g((n) => n.useSettingsSchema(t));
  },
  Settings: X({
    async all() {
      const e = await g((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await g((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = _(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), g((r) => r.updateSetting(e, n));
    }
  }),
  Network: X({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = mt(e);
      return yn(await g((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = mt(e), r = pn(t);
      await mn();
      const i = _(await g((l) => l.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return qe.set(s, r), X({
        streamId: s,
        async cancel() {
          qe.delete(s), await g((l) => l.networkCancelStream(s));
        }
      });
    }
  }),
  UI: X({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await g((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await g((l) => l.showToast(e, r)), s = _(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return We("panel", e, t);
    },
    async setTree(e, t) {
      const n = Ve(e);
      await nt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), We("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), We("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await g((n) => n.setSurfaceVisible(e, t));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(e, t) {
      if (typeof e != "string" && o("Invalid_request"), t !== null) {
        (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
        for (const n of ["x", "y", "width", "height"])
          (typeof t[n] != "number" || !Number.isFinite(t[n])) && o("Invalid_request");
        (t.width < 0 || t.height < 0) && o("Invalid_request");
      }
      await g((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = Ve(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await g((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = Ve(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await g((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return ne("key", e);
    }
  }),
  App: X({
    navigate(e) {
      return g((t) => t.navigate(pt(e)));
    },
    openInSidebar(e) {
      return g((t) => t.openInSidebar(pt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return g((e) => e.navigateBack());
    },
    navigateForward() {
      return g((e) => e.navigateForward());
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
      return Ce("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Ce("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Ce("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return ne("settings", e);
    },
    onThemeModeChanged(e) {
      return ne("theme", e);
    },
    onGraphChanged(e) {
      return ne("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return ne("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = _(await g((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: X({
    registerEditorCommand(e, t) {
      if (!he) return Promise.reject(new J("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = _(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (W(n.key) > 64 || W(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return g(
        (i) => i.registerEditorCommand(
          r,
          (s) => Pe(s, async () => {
            const l = await t();
            return _(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: S });
Object.defineProperty(globalThis, "console", {
  value: X({
    log: (...e) => re("info", e),
    info: (...e) => re("info", e),
    warn: (...e) => re("warn", e),
    error: (...e) => re("error", e),
    debug: (...e) => re("debug", e)
  })
});
async function Ct() {
  for (; ; ) {
    for (; ye.size; ) await Promise.allSettled([...ye]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), ye.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Pe(e, t) {
  ge && o("Invalid_request"), ge = e;
  try {
    const n = await t();
    return Qe && (Qe = !1, jt()), await Ct(), n;
  } finally {
    try {
      for (; Ie.length; ) {
        const n = Ie.shift();
        await g((r) => r.log(n.level, n.text));
      }
      if (ue) {
        const n = ue;
        ue = 0, await g(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Ie.length = 0, Ye = 0, ue = 0, ge = null;
    }
  }
}
async function On(e) {
  if (he && o("Invalid_request"), Fe) return [];
  he = !0;
  try {
    return await Pe(e, async () => {
      pe = Kt(await g((n) => n.getPluginInfo())), Fe = !0;
      const t = [];
      for (const n of Xe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(pe);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Ct(), [];
    });
  } catch (t) {
    for (const n of Xe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    he = !1;
  }
}
const fe = 96, de = 180, wn = 24, kn = 80, _n = 240, wt = 80, In = 1120, An = 680, ce = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, qn = "#33415566", Ee = "#7dd3fc", Pn = "#22d3ee", kt = "#c4b5fd", _t = "#fbbf24", It = "#f472b6", Te = "#e2e8f0", ve = "#94a3b8", At = "#020617", Me = "#0f172acc", Ge = "#33415580";
function le(e) {
  return typeof e == "string" ? e : "";
}
function qt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function xn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Sn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Ue(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function jn(e, t, n, r) {
  const i = e.length, s = Sn(xn(e.join("|"))), l = /* @__PURE__ */ new Map();
  e.forEach((I, G) => l.set(I, G));
  const b = [...e].sort((I, G) => (t[G] ?? 0) - (t[I] ?? 0) || I.localeCompare(G)), x = r && l.has(r) ? r : "", P = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), w = b.filter((I) => I !== x).slice(0, P), B = new Set(w), C = /* @__PURE__ */ new Map();
  w.forEach((I, G) => {
    C.set(I, Math.PI * 2 * G / Math.max(1, w.length) - Math.PI / 2);
  });
  const j = /* @__PURE__ */ new Map();
  for (const I of n)
    j.has(I.source) || j.set(I.source, []), j.has(I.target) || j.set(I.target, []), j.get(I.source).push(I.target), j.get(I.target).push(I.source);
  const Y = 150 + Math.sqrt(i) * 10, oe = 285 + Math.sqrt(i) * 15;
  return e.map((I, G) => {
    let N = 0, Z = 0;
    if (I !== x)
      if (B.has(I)) {
        const K = C.get(I) ?? 0;
        N = Math.cos(K) * Y, Z = Math.sin(K) * Y;
      } else {
        const K = j.get(I) ?? [];
        let m = "", A = -1;
        for (const Q of K) {
          const be = t[Q] ?? 0;
          C.has(Q) && be > A && (m = Q, A = be);
        }
        const H = m ? C.get(m) ?? 0 : Math.PI * 2 * (G * 0.61803398875 % 1), R = (s() - 0.5) * (m ? 0.42 : 0.18), L = (s() - 0.5) * 72, $e = Math.min(46, Math.sqrt(Math.max(0, t[I] ?? 0)) * 9), xe = oe + L - $e, Se = H + R;
        N = Math.cos(Se) * xe, Z = Math.sin(Se) * xe;
      }
    return {
      id: I,
      title: I,
      degree: t[I] ?? 0,
      x: N,
      y: Z,
      radius: 5 + Math.min(10, Math.sqrt(t[I] ?? 0) * 2.2)
    };
  });
}
function Cn(e, t, n, r, i, s, l, b = 0) {
  const x = {}, P = {}, w = /* @__PURE__ */ new Map();
  for (const [m, A, H, R] of e) {
    if (!A || !R || A === R) continue;
    x[A] = m || A, x[R] = H || R;
    const L = Ue(A, R);
    w.has(L) || (w.set(L, { id: L, source: A, target: R }), P[A] = (P[A] ?? 0) + 1, P[R] = (P[R] ?? 0) + 1);
  }
  if (t && !x[t] && (x[t] = n, P[t] = P[t] ?? 0), l)
    for (const [m, A] of l) P[m] = A;
  const B = [...w.values()], C = /* @__PURE__ */ new Map();
  for (const m of B)
    C.has(m.source) || C.set(m.source, []), C.has(m.target) || C.set(m.target, []), C.get(m.source).push(m.target), C.get(m.target).push(m.source);
  let j = /* @__PURE__ */ new Set();
  if (r === "local") {
    j.add(t);
    let m = [t];
    for (let A = 0; A < i; A += 1) {
      const H = [];
      for (const R of m)
        for (const L of C.get(R) ?? [])
          j.has(L) || (j.add(L), H.push(L));
      m = H;
    }
  } else
    for (const m of Object.keys(x)) j.add(m);
  const Y = s.trim().toLowerCase();
  if (Y) {
    const m = /* @__PURE__ */ new Set();
    for (const A of j)
      if ((x[A] ?? "").toLowerCase().includes(Y)) {
        m.add(A);
        for (const H of C.get(A) ?? []) m.add(H);
      }
    j = m;
  }
  const oe = j.size;
  let I = [...j];
  I.length > fe && (I.sort((m, A) => m === t ? -1 : A === t ? 1 : (P[A] ?? 0) - (P[m] ?? 0) || (x[m] ?? "").localeCompare(x[A] ?? "")), I = I.slice(0, fe));
  const G = new Set(I);
  let N = B.filter((m) => G.has(m.source) && G.has(m.target));
  const Z = N.length;
  if (N.length > de) {
    const m = /* @__PURE__ */ new Map();
    N.forEach((A, H) => {
      m.set(A.id, (P[A.source] ?? 0) + (P[A.target] ?? 0) - H * 1e-4);
    }), N.sort((A, H) => (m.get(H.id) ?? 0) - (m.get(A.id) ?? 0)), N = N.slice(0, de);
  }
  const K = jn(I, P, N, t);
  for (const m of K) m.title = x[m.id] ?? m.id;
  return {
    nodes: K,
    edges: N,
    centerId: t,
    totalNodes: Math.max(oe, b),
    totalEdges: Z,
    truncated: oe > K.length || Z > N.length,
    mode: r,
    depth: i,
    query: s
  };
}
S.ready(async () => {
  const e = S.state(null), t = S.state(!1), n = S.state(""), r = S.state("local"), i = S.state(1), s = S.state(""), l = S.state(null), b = S.state(null), x = S.state(1), P = S.state(0), w = { offsetX: 180, offsetY: 80, scale: 1 }, B = { width: In, height: An };
  let C = null, j = null;
  async function Y() {
    try {
      const a = (await S.App.getHostInfo())?.viewport;
      typeof a?.width == "number" && a.width > 0 && (B.width = a.width), typeof a?.height == "number" && a.height > 0 && (B.height = a.height);
    } catch {
    }
  }
  function oe(u, a = "") {
    return `[:find (sample ${u} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?sp :block/uuid ?su]
      [?tp :block/uuid ?tu]
      [?tp :block/name ?tn]
      ${a}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function I(u) {
    let a = "";
    for (const f of u)
      f === "\\" || f === '"' ? a += `\\${f}` : f === `
` ? a += "\\n" : f === "\r" ? a += "\\r" : f === "	" ? a += "\\t" : a += f;
    return `"${a}"`;
  }
  function G(u) {
    let a = [""];
    for (const f of u) {
      const c = f.toLowerCase(), d = f.toUpperCase();
      f.codePointAt(0) > 127 && c !== d && a.length * 2 <= 16 ? a = [
        ...a.map((k) => k + c),
        ...a.map((k) => k + d)
      ] : a = a.map((k) => k + c);
    }
    return [...new Set(a)];
  }
  function N(u) {
    const a = u.trim().toLowerCase();
    return a ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${G(a).flatMap((d) => {
      const h = I(d);
      return [
        `[(clojure.string/includes? ?slow ${h})]`,
        `[(clojure.string/includes? ?tlow ${h})]`
      ];
    }).join(`
        `)})` : "";
  }
  const Z = 160;
  function K(u, a, f) {
    const c = [...new Set(u.filter((T) => ce.test(T)))];
    if (!c.length) return null;
    const d = c.map((T) => `#uuid "${T}"`).join(" "), h = a === "both" ? `[(contains? ?ids ?su)]
        [(contains? ?ids ?tu)]` : `(or-join [?su ?tu ?ids]
        [(contains? ?ids ?su)]
        [(contains? ?ids ?tu)])`, k = f ? `[(tuple #uuid "${f[0]}" #uuid "${f[1]}") ?floor]
        [(> ?edge ?floor)]` : "";
    return `[:find (min ${Z} ?edge)
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?sp :block/uuid ?su]
      [?tp :block/uuid ?tu]
      [?tp :block/name ?tn]
      [(ground #{${d}}) ?ids]
      ${h}
      ${k}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function m(u, a) {
    if (Array.isArray(u)) {
      if (u.length === 2 && typeof u[0] == "string" && typeof u[1] == "string" && ce.test(u[0]) && ce.test(u[1])) {
        a.push([u[0], u[1]]);
        return;
      }
      for (const f of u) m(f, a);
    }
  }
  function A(u) {
    const a = [];
    m(u, a);
    const f = /* @__PURE__ */ new Set(), c = [];
    for (const [d, h] of a) {
      if (d === h) continue;
      const k = Ue(d, h);
      f.has(k) || (f.add(k), c.push([d, h]));
    }
    return c;
  }
  async function H(u) {
    return A(await S.DB.q(u));
  }
  async function R(u, a) {
    let f = [], c;
    for (; ; ) {
      const d = K(u, a, c);
      if (!d) return f;
      const h = [];
      if (m(await S.DB.q(d), h), !h.length) return f;
      if (c = h[h.length - 1], f = L(f, h), h.length < Z || f.length >= de) return f.slice(0, de);
    }
  }
  function L(...u) {
    const a = /* @__PURE__ */ new Set(), f = [];
    for (const c of u)
      for (const d of c) {
        const h = Ue(d[0], d[1]);
        a.has(h) || (a.add(h), f.push(d));
      }
    return f;
  }
  function $e(u) {
    const a = [...new Set(u.filter((c) => ce.test(c)))];
    return a.length ? `[:find ?title ?uuid
      :where
      [?page :block/title ?title]
      [?page :block/uuid ?uuid]
      [(ground #{${a.map((c) => `#uuid "${c}"`).join(" ")}}) ?ids]
      [(contains? ?ids ?uuid)]]` : null;
  }
  function xe(u) {
    return (Array.isArray(u) ? u : []).filter(
      (a) => Array.isArray(a) && a.length >= 2 && typeof a[0] == "string" && typeof a[1] == "string"
    );
  }
  async function Se(u) {
    const a = /* @__PURE__ */ new Map(), f = [...new Set(u.filter((c) => ce.test(c)))];
    for (let c = 0; c < f.length; c += wt) {
      const d = $e(f.slice(c, c + wt));
      if (d)
        for (const [h, k] of xe(await S.DB.q(d))) a.set(k, h || k);
    }
    return a;
  }
  async function Q(u, a = []) {
    const f = new Set(a);
    for (const [d, h] of u)
      f.add(d), f.add(h);
    const c = await Se([...f]);
    return u.map(([d, h]) => [
      c.get(d) || d,
      d,
      c.get(h) || h,
      h
    ]);
  }
  function be(...u) {
    const a = /* @__PURE__ */ new Set(), f = [];
    for (const c of u)
      for (const d of c) {
        const h = Ue(d[1], d[3]);
        a.has(h) || (a.add(h), f.push(d));
      }
    return f;
  }
  function Ot(u, a) {
    const f = /* @__PURE__ */ new Map();
    for (const c of u)
      c[1] === a && c[3] !== a ? f.set(c[3], c[2] || c[3]) : c[3] === a && c[1] !== a && f.set(c[1], c[0] || c[1]);
    return [...f.entries()].map(([c, d]) => ({ id: c, title: d })).sort((c, d) => c.title.localeCompare(d.title) || c.id.localeCompare(d.id));
  }
  function Et(u, a, f) {
    const c = /* @__PURE__ */ new Map();
    for (const d of u)
      c.set(d[1], (c.get(d[1]) ?? 0) + 1), c.set(d[3], (c.get(d[3]) ?? 0) + 1);
    return [...c.keys()].sort((d, h) => d === a ? -1 : h === a ? 1 : (c.get(h) ?? 0) - (c.get(d) ?? 0) || (f.get(d) ?? d).localeCompare(f.get(h) ?? h) || d.localeCompare(h));
  }
  async function Tt(u, a) {
    const f = await R([u], "either"), c = await Q(f, [u]);
    if (!c.length) return c;
    const d = Ot(c, u), h = [u, ...d.slice(0, fe - 1).map((V) => V.id)], k = await Q(await R(h, "both"));
    if (a === 1) return be(c, k);
    const T = [u, ...d.slice(0, kn).map((V) => V.id)], D = await Q(await R(T, "either")), E = /* @__PURE__ */ new Map();
    for (const V of D)
      E.set(V[1], V[0] || V[1]), E.set(V[3], V[2] || V[3]);
    const U = Et(D, u, E).slice(0, fe), F = await Q(await R(U, "both"));
    return be(c, D, F);
  }
  function Mt(u, a) {
    const f = new Set(a), c = [], d = [];
    for (const h of u) {
      const k = f.has(h[0]), T = f.has(h[1]);
      k && T ? c.push(h) : (k || T) && d.push(h);
    }
    return L(c, d).slice(0, de);
  }
  async function Bt(u, a) {
    let f = [];
    for (let E = 0; E < 2; E += 1)
      f = L(f, await H(oe(_n, N(a))));
    const c = /* @__PURE__ */ new Map();
    for (const [E, U] of f)
      c.set(E, (c.get(E) ?? 0) + 1), c.set(U, (c.get(U) ?? 0) + 1);
    const d = [...c.entries()].sort((E, U) => U[1] - E[1] || E[0].localeCompare(U[0])).slice(0, fe).map(([E]) => E);
    u && ce.test(u) && !d.includes(u) && (d.length >= fe ? d[d.length - 1] = u : d.push(u));
    const h = Mt(f, d), k = a.trim() ? await R(d, "both") : [], T = L(k, h).slice(0, de);
    return { rows: await Q(T, d), degrees: c, scannedNodes: c.size };
  }
  async function ie() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let u = await S.Editor.getCurrentPage();
        const a = u?.page?.id;
        a != null && (u = await S.Editor.getPage(a));
        const f = le(u?.uuid) || le(u?.name) || le(u?.title), c = le(u?.title) || le(u?.originalName) || le(u?.name) || "Current page", d = r.value === "global" ? await Bt(f, s.value) : null, h = d ? d.rows : await Tt(f, i.value), k = f || h[0]?.[1] || "";
        e.value = Cn(h, k, c, r.value, i.value, s.value, d?.degrees, d?.scannedNodes ?? 0), b.value = k || null, await Y(), rt(!1);
      } catch (u) {
        n.value = u instanceof Error ? u.message : String(u);
      } finally {
        t.value = !1;
      }
    }
  }
  function rt(u = !0) {
    const a = e.value;
    if (!a || a.nodes.length === 0) return;
    let f = 1 / 0, c = -1 / 0, d = 1 / 0, h = -1 / 0;
    for (const E of a.nodes)
      f = Math.min(f, E.x), c = Math.max(c, E.x), d = Math.min(d, E.y), h = Math.max(h, E.y);
    const k = Math.max(120, c - f + 260), T = Math.max(120, h - d + 200), D = Math.max(0.25, Math.min(1.8, Math.min(B.width / k, B.height / T)));
    w.scale = D, w.offsetX = 70 + (B.width - k * D) / 2 - f * D, w.offsetY = 70 + (B.height - T * D) / 2 - d * D, x.value = w.scale >= 1.15 ? 2 : w.scale >= 0.7 ? 1 : 0, u && (P.value += 1);
  }
  function Rt(u, a) {
    const f = e.value;
    if (!f) return null;
    let c = null, d = 1 / 0;
    for (const h of f.nodes) {
      const k = Math.hypot(h.x - u, h.y - a), T = Math.max(12, h.radius + 5);
      k <= T && k < d && (c = h, d = k);
    }
    return c;
  }
  function Ut(u) {
    const a = u;
    if (!a || typeof a.x != "number" || typeof a.y != "number") return;
    const f = Rt(a.x, a.y);
    if (a.type === "down") {
      C = { x: a.x, y: a.y, id: f?.id ?? null };
      return;
    }
    if (a.type === "move") {
      const c = f?.id ?? null;
      l.value !== c && (l.value = c);
      return;
    }
    if (a.type === "up" && C) {
      const c = Math.hypot(a.x - C.x, a.y - C.y), d = f?.id ?? null, h = C.id;
      if (C = null, c < 7 && d && d === h) {
        b.value = d;
        const k = Date.now();
        j?.id === d && k - j.at < 450 ? (j = null, S.UI.setPopupVisible("main", !1).then(
          () => S.App.navigate({ kind: "page", uuid: d })
        )) : j = { id: d, at: k };
      }
    }
  }
  function zt(u) {
    const a = u;
    if (!a || typeof a.deltaY != "number") return;
    const f = w.scale, c = Math.min(3.2, Math.max(0.25, f * Math.exp(a.deltaY * 15e-4)));
    if (Math.abs(c - f) < 1e-4) return;
    const d = typeof a.x == "number" ? a.x : 0, h = typeof a.y == "number" ? a.y : 0, k = w.offsetX + d * f, T = w.offsetY + h * f;
    w.scale = c, w.offsetX = k - d * c, w.offsetY = T - h * c;
    const D = c >= 1.15 ? 2 : c >= 0.7 ? 1 : 0;
    x.value !== D ? x.value = D : P.value += 1;
  }
  await S.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    P.value;
    const u = e.value, a = [], f = /* @__PURE__ */ new Map();
    if (u) {
      for (const p of u.edges)
        f.has(p.source) || f.set(p.source, /* @__PURE__ */ new Set()), f.has(p.target) || f.set(p.target, /* @__PURE__ */ new Set()), f.get(p.source).add(p.target), f.get(p.target).add(p.source);
      const U = new Map(u.nodes.map((p) => [p.id, p])), F = [], V = [];
      let ot = 0;
      const it = (p, z, $, se) => {
        p.length && (a.push(y.path({
          key: `${se}-batch-${ot}`,
          x: 0,
          y: 0,
          commands: [...p],
          stroke: z,
          strokeWidth: $
        })), p.length = 0, ot += 1);
      }, st = () => it(F, qn, 1, "edge"), at = () => it(V, Ee, 2, "active-edge"), ee = l.value, ct = ee ? f.get(ee) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), $t = new Set([...u.nodes].sort((p, z) => z.degree - p.degree || p.title.localeCompare(z.title)).slice(0, x.value >= 2 ? 18 : 10).map((p) => p.id));
      for (const p of u.edges) {
        const z = U.get(p.source), $ = U.get(p.target);
        if (!z || !$) continue;
        ee !== null && (p.source === ee || p.target === ee) ? (V.push(
          { type: "move", x: z.x, y: z.y },
          { type: "line", x: $.x, y: $.y }
        ), V.length >= 240 && at()) : (F.push(
          { type: "move", x: z.x, y: z.y },
          { type: "line", x: $.x, y: $.y }
        ), F.length >= 240 && st());
      }
      st(), at();
      const Dt = ct.size <= wn;
      for (const p of u.nodes) {
        const z = p.id === u.centerId, $ = p.id === ee || p.id === b.value, se = ee !== null && ct.has(p.id), lt = ee !== null && !$ && !se, Ne = $t.has(p.id), Nt = z || $ || se && Dt || Ne, He = z ? _t : $ ? Ee : se ? kt : Ne ? It : Pn, Ht = lt ? "#64748b" : Te, je = Math.max(3, Math.round(p.radius * 2));
        if (z || $ || Ne) {
          const ae = je + ($ ? 12 : 8);
          a.push(y.positioned({
            key: `halo-${p.id}`,
            x: p.x - ae / 2,
            y: p.y - ae / 2,
            child: y.circle({ diameter: ae, fill: `${He}22`, stroke: `${He}44`, strokeWidth: 1 })
          }));
        }
        if (a.push(y.positioned({
          key: `node-${p.id}`,
          x: p.x - je / 2,
          y: p.y - je / 2,
          child: y.circle({
            diameter: je,
            fill: lt ? "#475569" : He,
            stroke: $ ? "#f8fafc" : "#020617",
            strokeWidth: $ ? 2 : 1
          })
        })), Nt) {
          const ae = qt(p.title, 24), ut = Math.max(34, Array.from(ae).length * 7 + 14), ft = u.nodes.find((Vt) => Vt.id === u.centerId), Lt = ft ? p.x > ft.x : !1;
          a.push(y.positioned({
            key: `label-${p.id}`,
            x: z ? p.x - ut / 2 : Lt ? p.x - p.radius - 10 - ut : p.x + p.radius + 10,
            y: z ? p.y + p.radius + 10 : p.y - 11,
            child: y.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: $ ? "#0f172af2" : "#020617cc",
              borderColor: $ ? `${Ee}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [y.text({ content: ae, size: z ? 13 : 11, weight: z || $ ? 700 : 500, color: Ht, lineHeight: 15 })])
          }));
        }
      }
    }
    const c = u?.nodes.find((U) => U.id === b.value) ?? null, d = c ? f.get(c.id)?.size ?? 0 : 0, h = n.value || (u ? `${u.nodes.length} shown · ${u.edges.length} links · ${u.totalNodes} connected pages scanned${u.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), k = y.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Me,
      borderColor: Ge,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      y.row({ gap: 8, cross: "center" }, [
        y.column({ gap: 2, shrink: 1 }, [
          y.text({ content: "Graph View", size: 17, weight: 700, color: Te, lineHeight: 21 }),
          y.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: ve, lineHeight: 14 })
        ]),
        y.button({
          label: r.value === "local" ? "Local" : "Global",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", ie();
          }
        })
      ]),
      y.row({ gap: 6, cross: "center" }, [
        y.input({
          value: s.value,
          placeholder: "Filter visible titles…",
          onChange: (U) => {
            s.value = String(U?.value ?? "");
          },
          onSubmit: () => void ie()
        }),
        y.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void ie() })
      ]),
      y.text({ content: h, size: 11, color: n.value ? "#fca5a5" : ve, lineHeight: 15 })
    ]), T = y.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Me,
      borderColor: Ge,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      ...r.value === "local" ? [y.button({
        label: `Depth ${i.value}`,
        variant: "outline",
        onPress: () => {
          i.value = i.value === 1 ? 2 : 1, ie();
        }
      })] : [],
      y.button({ label: "Fit", variant: "outline", onPress: () => void Y().then(() => rt()) }),
      y.button({ label: "Close", variant: "ghost", onPress: () => void S.UI.setPopupVisible("main", !1) })
    ]), D = (U, F) => y.row({ gap: 7, cross: "center" }, [
      y.circle({ diameter: 8, fill: U }),
      y.text({ content: F, size: 11, color: ve, lineHeight: 14 })
    ]), E = c ? y.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: Me,
      borderColor: `${Ee}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      y.column({ gap: 3 }, [
        y.text({ content: qt(c.title, 38), size: 15, weight: 700, color: Te, lineHeight: 19 }),
        y.text({ content: `${c.degree} references · ${d} visible neighbors`, size: 11, color: ve, lineHeight: 14 })
      ]),
      y.row({ gap: 6, flexWrap: !0 }, [
        y.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void S.UI.setPopupVisible("main", !1).then(
            () => S.App.navigate({ kind: "page", uuid: c.id })
          )
        }),
        y.button({ label: "Clear", variant: "outline", onPress: () => {
          b.value = null;
        } })
      ]),
      y.text({ content: "Click another entity to inspect it. Double-click opens it directly.", size: 10, color: "#64748b", lineHeight: 13 })
    ]) : y.column({
      gap: 7,
      padding: 11,
      background: "#02061799",
      borderColor: "#33415544",
      borderWidth: 1,
      cornerRadius: 12
    }, [
      D(_t, "Current page"),
      D(It, "Highly connected hub"),
      D(kt, "Neighbor of focus"),
      y.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !u || u.nodes.length === 0 ? y.overlay([
      y.column({ background: At, heightViewport: 1 }, []),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [k]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [T]) }),
      y.align({ alignment: "center", child: y.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Me, borderColor: Ge, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        y.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: Te, align: "center" }),
        y.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : ve, align: "center", lineHeight: 16 })
      ]) })
    ]) : y.overlay([
      y.canvas({
        children: a,
        background: At,
        offsetX: w.offsetX,
        offsetY: w.offsetY,
        scale: w.scale,
        panEnabled: !0,
        onPointer: Ut,
        onWheel: zt,
        onViewport: (U) => {
          const F = U;
          !F || typeof F.offsetX != "number" || (w.offsetX = F.offsetX, w.offsetY = F.offsetY ?? w.offsetY, w.scale = F.scale ?? w.scale);
        }
      }),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [k]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [T]) }),
      y.align({ alignment: "bottom-leading", child: y.column({ padding: 16 }, [E]) })
    ]);
  });
  async function De() {
    await S.UI.setPopupVisible("main", !0), await ie();
  }
  await S.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    De
  ), await S.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    De
  ), await S.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    De
  ), S.App.onGraphChanged(() => {
    e.value && ie();
  });
});
export {
  On as run
};
