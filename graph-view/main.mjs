const ht = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class Q extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Ft = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new Q(e);
}
function V(e) {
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
  function i(u) {
    const m = V(u);
    return n += m, (m > 32768 || n > 65536) && o("Resource_limit"), u;
  }
  function s(u, m) {
    if ((++t > 4096 || m > 16 || (n += 16) > 65536) && o("Resource_limit"), u === null) return null;
    if (typeof u == "boolean") return u;
    if (typeof u == "string") return i(u);
    if (typeof u == "number")
      return Number.isFinite(u) || o("Invalid_request"), u;
    (typeof u != "object" || r.has(u)) && o("Invalid_request");
    const C = Array.isArray(u), x = Object.getPrototypeOf(u);
    (C ? x !== Array.prototype : x !== Object.prototype && x !== null) && o("Invalid_request"), r.add(u);
    try {
      const k = Object.getOwnPropertyDescriptors(u);
      if (Reflect.ownKeys(k).some((O) => typeof O != "string") && o("Invalid_request"), C)
        return u.length > 4096 && o("Resource_limit"), Object.keys(k).length !== u.length + 1 && o("Invalid_request"), Array.from({ length: u.length }, (O, j) => {
          const X = k[String(j)];
          return (!X || !("value" in X)) && o("Invalid_request"), s(X.value, m + 1);
        });
      const R = /* @__PURE__ */ Object.create(null);
      for (const O of Object.keys(k)) {
        const j = k[O];
        "value" in j || o("Invalid_request"), j.value !== void 0 && (R[i(O)] = s(j.value, m + 1));
      }
      return R;
    } finally {
      r.delete(u);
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
function yt(e) {
  if (e === void 0) return !1;
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Xt(e) {
  typeof e != "string" && o("Invalid_request"), _(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function F(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Ct(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Ve(e) {
  const t = _(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function qe(e, t = !1) {
  const n = _(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    _e(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function Yt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Kt(e) {
  const t = _(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const m of Object.keys(s))
      (m === "uuid" || m === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(m) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const u = qe(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(u).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: te(s.content),
      properties: u,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function pt(e) {
  const t = _(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), qe("properties" in t ? t.properties : {});
}
function _e(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), V(e) > 64 && o("Resource_limit"), e;
}
function te(e) {
  return typeof e != "string" && o("Invalid_request"), _(e);
}
function Zt(e, t, n = !1) {
  if (e === void 0) return;
  const r = _(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function Qt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ht.length || t.some((n) => !ht.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), F({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let he = null, be = null, Xe = !1, ye = !1;
const pe = /* @__PURE__ */ new Set(), Ye = [], Pe = [];
let Ke = 0;
function et(e) {
  return pe.add(e), Promise.prototype.then.call(
    e,
    () => pe.delete(e),
    () => pe.delete(e)
  ), e;
}
class Jt extends Promise {
  then(t, n) {
    return et(super.then(t, n));
  }
}
function h(e) {
  if (!he) return Promise.reject(new Q("Invalid_request"));
  const t = e(he).catch((n) => {
    throw typeof n == "string" && Ft.has(n) ? new Q(n) : n;
  });
  return et(t);
}
function en(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new Q("Unsupported")) : Xe ? e === void 0 ? Promise.resolve() : Promise.reject(new Q("Unsupported")) : new Jt(
    (t, n) => Ye.push({ callback: e, resolve: t, reject: n })
  );
}
const tn = 32, nn = 8192, rn = 2048;
let fe = 0;
function on(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(_(e));
  } catch (t) {
    if (t instanceof Q) return `<${t.code}>`;
    throw t;
  }
}
function sn(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const u = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + u > t) break;
    r += i, n += u;
  }
  return r;
}
function oe(e, t) {
  if (Pe.length >= tn) {
    fe++;
    return;
  }
  const n = sn(
    t.map(on).join(" "),
    rn
  ), r = V(n);
  if (Ke + r > nn) {
    fe++;
    return;
  }
  Ke += r, Pe.push({ level: e, text: n });
}
function bt(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = _({ query: e, inputs: t });
  return h(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function an(e) {
  const t = _(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return h((n) => n.querySimple(t));
}
const tt = /* @__PURE__ */ new Map(), ze = /* @__PURE__ */ new Map(), Ue = /* @__PURE__ */ new Map();
function cn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function ln(e) {
  return h(
    (t) => t.allocateCallback(
      (n, r) => Se(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function un(e, t, n) {
  const r = cn(e);
  n.set(r, t);
  let i = ze.get(r);
  return i || (i = ln((s) => {
    const u = tt.get(r);
    if (u) return u(s);
  }), ze.set(r, i)), i;
}
function St(e) {
  tt.delete(e);
  const t = ze.get(e);
  return t ? (ze.delete(e), t) : null;
}
function jt(e) {
  e.length !== 0 && Promise.all(e).then((t) => h((n) => n.releaseCallbacks(t))).catch(
    (t) => oe("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function fn(e, t) {
  const n = Ue.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = St(i);
      s && r.push(s);
    }
  jt(r);
}
function dn(e, t) {
  const n = [];
  for (const r of [...Ue.get(e) ?? []])
    if (!t.has(r)) {
      const i = St(r);
      i && n.push(i);
    }
  for (const [r, i] of t) tt.set(r, i);
  t.size === 0 ? Ue.delete(e) : Ue.set(e, new Set(t.keys())), jt(n);
}
async function De(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && xe.has(e))
    return await De(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await un(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return V(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await De(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const u of Object.keys(e)) {
      V(u) > 128 && o("Resource_limit");
      const m = e[u];
      m !== void 0 && (s[u] = await De(m, t + 1, [...n, u], r));
    }
    return s;
  }
  o("Invalid_request");
}
const nt = /* @__PURE__ */ new Map();
let Ze = !1, Qe = !1, Je = !1;
function Ot() {
  if (nt.size !== 0) {
    if (!he) {
      Je = !0;
      return;
    }
    Qe = !0, !Ze && (Ze = !0, et(Promise.resolve().then(gn)));
  }
}
async function rt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await De(await t(), 0, [e], n);
    await h((i) => i.setUiTree(e, r)), dn(e, n);
  } catch (r) {
    throw fn(e, n), r;
  }
}
async function gn() {
  for (; Qe; ) {
    Qe = !1;
    for (const [e, t] of nt)
      try {
        await rt(e, t);
      } catch (n) {
        oe("error", [n instanceof Error ? n : String(n)]);
      }
  }
  Ze = !1;
}
const xe = /* @__PURE__ */ new WeakSet();
function hn(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Ot());
    }
  };
  return xe.add(n), n;
}
function We(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), V(e) > 64 && o("Resource_limit"), e;
}
function M(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function P(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = F({
  text(e) {
    return typeof e == "string" ? P("text", { content: e }) : (M(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), P("text", e));
  },
  button(e) {
    return M(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), P("button", e);
  },
  input(e) {
    return M(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), P("text-input", e);
  },
  checkbox(e) {
    return M(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), P("checkbox", e);
  },
  link(e) {
    return M(e, ["label", "url"]), P("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? P("column", { children: e }) : (M(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), P("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? P("row", { children: e }) : (M(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !xe.has(e.flexWrap) && o("Invalid_request"), P("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return P("grid", { columns: 1, children: e });
    M(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && xe.has(n)) && o("Invalid_request"), P("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return M(e, ["diameter", "fill", "stroke", "strokeWidth"]), P("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return M(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), P("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? P("overlay", { children: e }) : (M(e, ["alignment", "children"]), P("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return M(e, ["alignment", "child"]), P("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return M(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), P("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && xe.has(t)) && o("Invalid_request"), P("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return P("divider", {});
  },
  spacer(e) {
    return P("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return P("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? P("canvas", { children: e }) : (M(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), P("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return M(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return M(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return M(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), P("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return M(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), P("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return M(e, ["tex", "display", "color", "fontSize"]), P("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? P("rich-text", { runs: e }) : (M(e, ["runs"]), P("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return M(e, ["key", "group", "child"]), P("drop-target", e);
  },
  dragSource(e) {
    M(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return P("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return M(e, ["uuid", "editable"]), P("block", e);
  }
});
function Te(e, t, n) {
  if (!ye) return Promise.reject(new Q("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = _(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), h(
    (s) => s.registerChrome(
      _(i),
      (u, m) => Se(u, async () => (await n(m), []))
    )
  );
}
function mt(e) {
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
const Ie = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, vt = {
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
  return typeof t != "function" && o("Invalid_request"), Ie[e].push(t), vt[e] ? Promise.resolve() : h(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Se(r, async () => {
        const s = _(i);
        for (const u of Ie[e]) await u(s);
        return [];
      })
    )
  ).then(
    () => {
      vt[e] = !0;
    },
    (n) => {
      const r = Ie[e].indexOf(t);
      throw r >= 0 && Ie[e].splice(r, 1), n;
    }
  );
}
const yn = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], pn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function wt(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const m of Object.keys(n))
    ["url", "method", "headers", "body"].includes(m) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), V(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  yn.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const m = Object.entries(n.headers);
    m.length > 32 && o("Resource_limit");
    const C = /* @__PURE__ */ new Set();
    for (const [x, k] of m) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(x) || V(x) > 64 || typeof k != "string" || /[\u0000-\u001f\u007f]/.test(k)) && o("Invalid_request"), V(k) > 2048 && o("Resource_limit");
      const R = x.toLowerCase();
      (pn.has(R) || C.has(R)) && o("Invalid_request"), C.add(R), s[x] = k;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), V(n.body) > 24 * 1024 && o("Resource_limit"));
  const u = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (u.body = n.body), _(u);
}
function bn(e) {
  const t = _(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), F({
    status: n.status,
    headers: Ct(n.headers),
    body: n.body
  });
}
const Ce = /* @__PURE__ */ new Map();
let we = null;
function mn(e) {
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
async function vn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Ce.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Ct(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Ce.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Ce.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function wn() {
  if (!we) {
    const e = ne(
      "network",
      (t) => vn(t)
    );
    we = e, e.catch(() => {
      we === e && (we = null);
    });
  }
  return we;
}
function kn(e, t) {
  const n = _(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (V(n.key) > 64 || V(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function Ge(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = kn(e, t), i = r.key;
  await h((s) => s.registerSurface(r)), n !== void 0 && (await rt(i, n), nt.set(i, n));
}
function B(e, ...t) {
  const n = _([e, ...t]);
  return h((r) => r.graphSchema(n));
}
const Me = /* @__PURE__ */ new Set();
function kt(e) {
  typeof e != "function" && o("Invalid_request"), (!be?.grantedCapabilities.includes("graph_read") || !be.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Ie.db.length || ne("db", async (n) => {
    for (const r of [...Me])
      Me.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Me.add(t), () => {
    Me.delete(t);
  };
}
const S = F({
  ready: en,
  get baseInfo() {
    return be || o("Invalid_request"), be;
  },
  Editor: F({
    getAllTags: () => B("getAllTags"),
    getAllProperties: () => B("getAllProperties"),
    getTagsByName: (e) => B("getTagsByName", e),
    getTag: (e) => B("getTag", w(e)),
    getTagObjects: (e) => B("getTagObjects", w(e)),
    getProperty: (e) => B("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return B("createTag", e, r);
      const i = _(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), _e(s.name);
      return B("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return B("upsertProperty", e, t, n);
    },
    removeProperty: (e) => B("removeProperty", e),
    addBlockTag(e, t) {
      return B("addBlockTag", w(e), w(t));
    },
    removeBlockTag(e, t) {
      return B("removeBlockTag", w(e), w(t));
    },
    addTagProperty(e, t) {
      return B("addTagProperty", w(e), w(t));
    },
    removeTagProperty(e, t) {
      return B("removeTagProperty", w(e), w(t));
    },
    addTagExtends(e, t) {
      return B("addTagExtends", w(e), w(t));
    },
    removeTagExtends(e, t) {
      return B("removeTagExtends", w(e), w(t));
    },
    setPropertyNodeTags(e, t) {
      return B("setPropertyNodeTags", w(e), t);
    },
    addPropertyValueChoices(e, t) {
      return B("addPropertyValueChoices", w(e), t.map(w));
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
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await h((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = w(e), i = Kt(t), s = Yt(n);
      return h((u) => u.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = w(e), i = te(t), s = pt(n);
      return h(
        (u) => u.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = w(e), i = te(t), s = pt(n);
      return h(
        (u) => u.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = w(e), r = qe(t, !0);
      return h((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = w(e), r = qe(t);
      return h((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = w(e), i = te(t), s = _(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: u = {}, ...m } = s, C = qe(u), x = Ve(m);
      return h(
        (k) => k.createBlockWithProperties(r, i, x, C)
      );
    },
    getCurrentPageBlocksTree() {
      return h((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return h((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = w(e), r = Xt(t);
      return h((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = w(e);
      return h((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return h((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), h((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = w(e);
      return h((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = w(e);
      return h((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = w(e);
      return h((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = w(e), i = w(t), s = _(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([u, m]) => !["before", "children"].includes(u) || typeof m != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), h((u) => u.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = te(e), i = _(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = _(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, u] of Object.entries(i))
        s === "customUUID" ? (typeof u != "string" && o("Invalid_request"), Ve({ customUUID: u })) : s === "redirect" ? u !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return h((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = w(e), r = te(t);
      return r.trim() || o("Invalid_request"), h((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = w(e);
      return h((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = w(e);
      return h((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = w(e);
      return h((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await h((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await h((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => h((e) => e.getCurrentBlock()),
    getCurrentPage: () => h((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = yt(t), r = w(e);
      return h(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      yt(t) && o("Unsupported");
      const n = w(e);
      return h((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = w(e);
      return h((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = w(e), i = te(t), s = Ve(n);
      return h((u) => u.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = w(e), i = te(t), s = _(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const m of Object.keys(s))
        m === "schema" && o("Unsupported"), m !== "properties" && o("Invalid_request");
      const u = "properties" in s ? s.properties : {};
      (!u || typeof u != "object" || Array.isArray(u)) && o("Invalid_request"), Object.keys(u).length > 32 && o("Resource_limit");
      for (const [m, C] of Object.entries(u))
        _e(m), C !== null && !["string", "number", "boolean"].includes(typeof C) && o("Unsupported");
      return h(
        (m) => m.updateBlock(
          r,
          i,
          u
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = w(e), s = _e(t), u = _(n);
      if (u === null && o("Invalid_request"), Array.isArray(u) || r?.reset || r?.entityId) {
        const m = _(r ?? {});
        for (const [C, x] of Object.entries(m))
          (!["reset", "entityId"].includes(C) || typeof x != "boolean") && o("Invalid_request");
        return B(
          "assignProperty",
          i,
          s,
          Array.isArray(u) ? u : [u],
          m.reset ?? !1,
          m.entityId ?? !1
        );
      }
      return typeof u != "string" && typeof u != "number" && typeof u != "boolean" && o("Unsupported"), Zt(r, ["reset", "entityId"], !0), h((m) => m.upsertBlockProperty(i, s, u));
    },
    removeBlockProperty(e, t) {
      const n = w(e), r = _e(t);
      return h((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = w(e);
      return h((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return Te("block-context-menu", e, t);
    }
  }),
  DB: F({
    onChanged: kt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), kt(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((u) => u.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: bt,
    datascriptQuery: bt,
    querySimple: an
  }),
  state: hn,
  ui: y,
  useSettingsSchema(e) {
    if (!ye) return Promise.reject(new Q("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = _(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return h((n) => n.useSettingsSchema(t));
  },
  Settings: F({
    async all() {
      const e = await h((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await h((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = _(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), h((r) => r.updateSetting(e, n));
    }
  }),
  Network: F({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = wt(e);
      return bn(await h((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = wt(e), r = mn(t);
      await wn();
      const i = _(await h((u) => u.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return Ce.set(s, r), F({
        streamId: s,
        async cancel() {
          Ce.delete(s), await h((u) => u.networkCancelStream(s));
        }
      });
    }
  }),
  UI: F({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await h((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await h((u) => u.showToast(e, r)), s = _(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Ge("panel", e, t);
    },
    async setTree(e, t) {
      const n = We(e);
      await rt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ge("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ge("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await h((n) => n.setSurfaceVisible(e, t));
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
      await h((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = We(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await h((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = We(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await h((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return ne("key", e);
    }
  }),
  App: F({
    navigate(e) {
      return h((t) => t.navigate(mt(e)));
    },
    openInSidebar(e) {
      return h((t) => t.openInSidebar(mt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return h((e) => e.navigateBack());
    },
    navigateForward() {
      return h((e) => e.navigateForward());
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
      return Te("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Te("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Te("command-palette", e, t);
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
      const e = _(await h((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: F({
    registerEditorCommand(e, t) {
      if (!ye) return Promise.reject(new Q("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = _(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (V(n.key) > 64 || V(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return h(
        (i) => i.registerEditorCommand(
          r,
          (s) => Se(s, async () => {
            const u = await t();
            return _(u), u;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: S });
Object.defineProperty(globalThis, "console", {
  value: F({
    log: (...e) => oe("info", e),
    info: (...e) => oe("info", e),
    warn: (...e) => oe("warn", e),
    error: (...e) => oe("error", e),
    debug: (...e) => oe("debug", e)
  })
});
async function Et() {
  for (; ; ) {
    for (; pe.size; ) await Promise.allSettled([...pe]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), pe.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Se(e, t) {
  he && o("Invalid_request"), he = e;
  try {
    const n = await t();
    return Je && (Je = !1, Ot()), await Et(), n;
  } finally {
    try {
      for (; Pe.length; ) {
        const n = Pe.shift();
        await h((r) => r.log(n.level, n.text));
      }
      if (fe) {
        const n = fe;
        fe = 0, await h(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Pe.length = 0, Ke = 0, fe = 0, he = null;
    }
  }
}
async function Tn(e) {
  if (ye && o("Invalid_request"), Xe) return [];
  ye = !0;
  try {
    return await Se(e, async () => {
      be = Qt(await h((n) => n.getPluginInfo())), Xe = !0;
      const t = [];
      for (const n of Ye.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(be);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Et(), [];
    });
  } catch (t) {
    for (const n of Ye.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ye = !1;
  }
}
const de = 96, ge = 180, _n = 24, In = 80, An = 240, _t = 80, qn = 1120, Pn = 680, le = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, xn = "#33415566", Be = "#7dd3fc", Cn = "#22d3ee", It = "#c4b5fd", At = "#fbbf24", qt = "#f472b6", Re = "#e2e8f0", ke = "#94a3b8", Pt = "#020617", $e = "#0f172acc", Fe = "#33415580";
function ue(e) {
  return typeof e == "string" ? e : "";
}
function xt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function Sn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function jn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Ae(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function On(e, t, n, r) {
  const i = e.length, s = jn(Sn(e.join("|"))), u = /* @__PURE__ */ new Map();
  e.forEach((I, W) => u.set(I, W));
  const m = [...e].sort((I, W) => (t[W] ?? 0) - (t[I] ?? 0) || I.localeCompare(W)), C = r && u.has(r) ? r : "", x = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), k = m.filter((I) => I !== C).slice(0, x), R = new Set(k), O = /* @__PURE__ */ new Map();
  k.forEach((I, W) => {
    O.set(I, Math.PI * 2 * W / Math.max(1, k.length) - Math.PI / 2);
  });
  const j = /* @__PURE__ */ new Map();
  for (const I of n)
    j.has(I.source) || j.set(I.source, []), j.has(I.target) || j.set(I.target, []), j.get(I.source).push(I.target), j.get(I.target).push(I.source);
  const X = 150 + Math.sqrt(i) * 10, ie = 285 + Math.sqrt(i) * 15;
  return e.map((I, W) => {
    let z = 0, K = 0;
    if (I !== C)
      if (R.has(I)) {
        const Z = O.get(I) ?? 0;
        z = Math.cos(Z) * X, K = Math.sin(Z) * X;
      } else {
        const Z = j.get(I) ?? [];
        let v = "", q = -1;
        for (const me of Z) {
          const Oe = t[me] ?? 0;
          O.has(me) && Oe > q && (v = me, q = Oe);
        }
        const N = v ? O.get(v) ?? 0 : Math.PI * 2 * (W * 0.61803398875 % 1), H = (s() - 0.5) * (v ? 0.42 : 0.18), Y = (s() - 0.5) * 72, re = Math.min(46, Math.sqrt(Math.max(0, t[I] ?? 0)) * 9), J = ie + Y - re, je = N + H;
        z = Math.cos(je) * J, K = Math.sin(je) * J;
      }
    return {
      id: I,
      title: I,
      degree: t[I] ?? 0,
      x: z,
      y: K,
      radius: 5 + Math.min(10, Math.sqrt(t[I] ?? 0) * 2.2)
    };
  });
}
function En(e, t, n, r, i, s, u, m = 0) {
  const C = {}, x = {}, k = /* @__PURE__ */ new Map();
  for (const [v, q, N, H] of e) {
    if (!q || !H || q === H) continue;
    C[q] = v || q, C[H] = N || H;
    const Y = Ae(q, H);
    k.has(Y) || (k.set(Y, { id: Y, source: q, target: H }), x[q] = (x[q] ?? 0) + 1, x[H] = (x[H] ?? 0) + 1);
  }
  if (t && !C[t] && (C[t] = n, x[t] = x[t] ?? 0), u)
    for (const [v, q] of u) x[v] = q;
  const R = [...k.values()], O = /* @__PURE__ */ new Map();
  for (const v of R)
    O.has(v.source) || O.set(v.source, []), O.has(v.target) || O.set(v.target, []), O.get(v.source).push(v.target), O.get(v.target).push(v.source);
  let j = /* @__PURE__ */ new Set();
  if (r === "local") {
    j.add(t);
    let v = [t];
    for (let q = 0; q < i; q += 1) {
      const N = [];
      for (const H of v)
        for (const Y of O.get(H) ?? [])
          j.has(Y) || (j.add(Y), N.push(Y));
      v = N;
    }
  } else
    for (const v of Object.keys(C)) j.add(v);
  const X = s.trim().toLowerCase();
  if (X) {
    const v = /* @__PURE__ */ new Set();
    for (const q of j)
      if ((C[q] ?? "").toLowerCase().includes(X)) {
        v.add(q);
        for (const N of O.get(q) ?? []) v.add(N);
      }
    j = v;
  }
  const ie = j.size;
  let I = [...j];
  I.length > de && (I.sort((v, q) => v === t ? -1 : q === t ? 1 : (x[q] ?? 0) - (x[v] ?? 0) || (C[v] ?? "").localeCompare(C[q] ?? "")), I = I.slice(0, de));
  const W = new Set(I);
  let z = R.filter((v) => W.has(v.source) && W.has(v.target));
  const K = z.length;
  if (z.length > ge) {
    const v = /* @__PURE__ */ new Map();
    z.forEach((q, N) => {
      v.set(q.id, (x[q.source] ?? 0) + (x[q.target] ?? 0) - N * 1e-4);
    }), z.sort((q, N) => (v.get(N.id) ?? 0) - (v.get(q.id) ?? 0)), z = z.slice(0, ge);
  }
  const Z = On(I, x, z, t);
  for (const v of Z) v.title = C[v.id] ?? v.id;
  return {
    nodes: Z,
    edges: z,
    centerId: t,
    totalNodes: Math.max(ie, m),
    totalEdges: K,
    truncated: ie > Z.length || K > z.length,
    mode: r,
    depth: i,
    query: s
  };
}
S.ready(async () => {
  const e = S.state(null), t = S.state(!1), n = S.state(""), r = S.state("local"), i = S.state(1), s = S.state(""), u = S.state(null), m = S.state(null), C = S.state(1), x = S.state(0), k = { offsetX: 180, offsetY: 80, scale: 1 }, R = { width: qn, height: Pn };
  let O = null, j = null;
  async function X() {
    try {
      const a = (await S.App.getHostInfo())?.viewport;
      typeof a?.width == "number" && a.width > 0 && (R.width = a.width), typeof a?.height == "number" && a.height > 0 && (R.height = a.height);
    } catch {
    }
  }
  function ie(l, a = "") {
    return `[:find (sample ${l} ?edge)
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
  function I(l) {
    let a = "";
    for (const d of l)
      d === "\\" || d === '"' ? a += `\\${d}` : d === `
` ? a += "\\n" : d === "\r" ? a += "\\r" : d === "	" ? a += "\\t" : a += d;
    return `"${a}"`;
  }
  function W(l) {
    let a = [""];
    for (const d of l) {
      const c = d.toLowerCase(), f = d.toUpperCase();
      d.codePointAt(0) > 127 && c !== f && a.length * 2 <= 16 ? a = [
        ...a.map((b) => b + c),
        ...a.map((b) => b + f)
      ] : a = a.map((b) => b + c);
    }
    return [...new Set(a)];
  }
  function z(l) {
    const a = l.trim().toLowerCase();
    return a ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${W(a).flatMap((f) => {
      const g = I(f);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const K = 160;
  function Z(l, a, d, c) {
    const f = [...new Set(l.filter((A) => le.test(A)))];
    if (!f.length) return null;
    const g = f.map((A) => `#uuid "${A}"`).join(" "), b = f.map((A) => `#uuid "${A}"`).join(" "), E = c ? `[(tuple #uuid "${c[0]}" #uuid "${c[1]}") ?floor]
        [(> ?edge ?floor)]` : "", T = d === "outgoing" ? `[(ground [${b}]) [?su ...]]
        [?sp :block/uuid ?su]
        [?b :block/page ?sp]
        [?b :block/refs ?tp]
        [?tp :block/uuid ?tu]
        ${a === "both" ? `[(ground #{${g}}) ?target-scope]
        [(contains? ?target-scope ?tu)]` : ""}` : `[(ground [${b}]) [?tu ...]]
        [?tp :block/uuid ?tu]
        [?b :block/refs ?tp]
        [?b :block/page ?sp]
        [?sp :block/uuid ?su]
        ${a === "both" ? `[(ground #{${g}}) ?source-scope]
        [(contains? ?source-scope ?su)]` : ""}`;
    return `[:find (min ${K} ?edge)
      :where
      ${T}
      [?tp :block/name ?tn]
      ${E}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function v(l, a) {
    if (Array.isArray(l)) {
      if (l.length === 2 && typeof l[0] == "string" && typeof l[1] == "string" && le.test(l[0]) && le.test(l[1])) {
        a.push([l[0], l[1]]);
        return;
      }
      for (const d of l) v(d, a);
    }
  }
  function q(l) {
    const a = [];
    v(l, a);
    const d = /* @__PURE__ */ new Set(), c = [];
    for (const [f, g] of a) {
      if (f === g) continue;
      const b = Ae(f, g);
      d.has(b) || (d.add(b), c.push([f, g]));
    }
    return c;
  }
  async function N(l) {
    return q(await S.DB.q(l));
  }
  function H(l, a) {
    const d = /* @__PURE__ */ new Set(), c = [], f = Math.max(l.length, a.length);
    for (let g = 0; g < f; g += 1)
      for (const b of [l[g], a[g]]) {
        if (!b) continue;
        const E = Ae(b[0], b[1]);
        d.has(E) || (d.add(E), c.push(b));
      }
    return c;
  }
  async function Y(l, a, d, c) {
    const f = Z(l, a, d, c);
    if (!f) return { pairs: [], rawCount: 0 };
    const g = [];
    return v(await S.DB.q(f), g), g.length ? {
      pairs: q(g),
      rawCount: g.length,
      after: g[g.length - 1]
    } : { pairs: [], rawCount: 0 };
  }
  async function re(l, a) {
    let d = [], c = [], f, g, b = !1, E = !1, T = [];
    for (; (!b || !E) && T.length < ge; ) {
      if (!b) {
        const A = await Y(l, a, "outgoing", f);
        d = J(d, A.pairs), f = A.after, b = A.rawCount < K;
      }
      if (!E) {
        const A = await Y(l, a, "incoming", g);
        c = J(c, A.pairs), g = A.after, E = A.rawCount < K;
      }
      T = H(d, c);
    }
    return T.slice(0, ge);
  }
  function J(...l) {
    const a = /* @__PURE__ */ new Set(), d = [];
    for (const c of l)
      for (const f of c) {
        const g = Ae(f[0], f[1]);
        a.has(g) || (a.add(g), d.push(f));
      }
    return d;
  }
  function je(l) {
    const a = [...new Set(l.filter((c) => le.test(c)))];
    return a.length ? `[:find ?title ?uuid
      :where
      [?page :block/title ?title]
      [?page :block/uuid ?uuid]
      [(ground #{${a.map((c) => `#uuid "${c}"`).join(" ")}}) ?ids]
      [(contains? ?ids ?uuid)]]` : null;
  }
  function me(l) {
    return (Array.isArray(l) ? l : []).filter(
      (a) => Array.isArray(a) && a.length >= 2 && typeof a[0] == "string" && typeof a[1] == "string"
    );
  }
  async function Oe(l) {
    const a = /* @__PURE__ */ new Map(), d = [...new Set(l.filter((c) => le.test(c)))];
    for (let c = 0; c < d.length; c += _t) {
      const f = je(d.slice(c, c + _t));
      if (f)
        for (const [g, b] of me(await S.DB.q(f))) a.set(b, g || b);
    }
    return a;
  }
  async function ve(l, a = []) {
    const d = new Set(a);
    for (const [f, g] of l)
      d.add(f), d.add(g);
    const c = await Oe([...d]);
    return l.map(([f, g]) => [
      c.get(f) || f,
      f,
      c.get(g) || g,
      g
    ]);
  }
  function ot(...l) {
    const a = /* @__PURE__ */ new Set(), d = [];
    for (const c of l)
      for (const f of c) {
        const g = Ae(f[1], f[3]);
        a.has(g) || (a.add(g), d.push(f));
      }
    return d;
  }
  function Tt(l, a) {
    const d = /* @__PURE__ */ new Map();
    for (const c of l)
      c[1] === a && c[3] !== a ? d.set(c[3], c[2] || c[3]) : c[3] === a && c[1] !== a && d.set(c[1], c[0] || c[1]);
    return [...d.entries()].map(([c, f]) => ({ id: c, title: f })).sort((c, f) => c.title.localeCompare(f.title) || c.id.localeCompare(f.id));
  }
  function Mt(l, a, d) {
    const c = /* @__PURE__ */ new Map();
    for (const f of l)
      c.set(f[1], (c.get(f[1]) ?? 0) + 1), c.set(f[3], (c.get(f[3]) ?? 0) + 1);
    return [...c.keys()].sort((f, g) => f === a ? -1 : g === a ? 1 : (c.get(g) ?? 0) - (c.get(f) ?? 0) || (d.get(f) ?? f).localeCompare(d.get(g) ?? g) || f.localeCompare(g));
  }
  async function Bt(l, a) {
    const d = await re([l], "either"), c = await ve(d, [l]);
    if (!c.length) return c;
    const f = Tt(c, l), g = [l, ...f.slice(0, de - 1).map((L) => L.id)], b = await ve(await re(g, "both"));
    if (a === 1) return ot(c, b);
    const E = [l, ...f.slice(0, In).map((L) => L.id)], T = await ve(await re(E, "either")), A = /* @__PURE__ */ new Map();
    for (const L of T)
      A.set(L[1], L[0] || L[1]), A.set(L[3], L[2] || L[3]);
    const $ = Mt(T, l, A).slice(0, de), G = await ve(await re($, "both"));
    return ot(c, T, G);
  }
  function Rt(l, a) {
    const d = new Set(a), c = [], f = [];
    for (const g of l) {
      const b = d.has(g[0]), E = d.has(g[1]);
      b && E ? c.push(g) : (b || E) && f.push(g);
    }
    return J(c, f).slice(0, ge);
  }
  async function $t(l, a) {
    let d = [];
    for (let A = 0; A < 2; A += 1)
      d = J(d, await N(ie(An, z(a))));
    const c = /* @__PURE__ */ new Map();
    for (const [A, $] of d)
      c.set(A, (c.get(A) ?? 0) + 1), c.set($, (c.get($) ?? 0) + 1);
    const f = [...c.entries()].sort((A, $) => $[1] - A[1] || A[0].localeCompare($[0])).slice(0, de).map(([A]) => A);
    l && le.test(l) && !f.includes(l) && (f.length >= de ? f[f.length - 1] = l : f.push(l));
    const g = Rt(d, f), b = a.trim() ? await re(f, "both") : [], E = J(b, g).slice(0, ge);
    return { rows: await ve(E, f), degrees: c, scannedNodes: c.size };
  }
  async function se() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let l = await S.Editor.getCurrentPage();
        const a = l?.page?.id;
        a != null && (l = await S.Editor.getPage(a));
        const d = ue(l?.uuid) || ue(l?.name) || ue(l?.title), c = ue(l?.title) || ue(l?.originalName) || ue(l?.name) || "Current page", f = r.value === "global" ? await $t(d, s.value) : null, g = f ? f.rows : await Bt(d, i.value), b = d || g[0]?.[1] || "";
        e.value = En(g, b, c, r.value, i.value, s.value, f?.degrees, f?.scannedNodes ?? 0), m.value = b || null, await X(), it(!1);
      } catch (l) {
        n.value = l instanceof Error ? l.message : String(l);
      } finally {
        t.value = !1;
      }
    }
  }
  function it(l = !0) {
    const a = e.value;
    if (!a || a.nodes.length === 0) return;
    let d = 1 / 0, c = -1 / 0, f = 1 / 0, g = -1 / 0;
    for (const A of a.nodes)
      d = Math.min(d, A.x), c = Math.max(c, A.x), f = Math.min(f, A.y), g = Math.max(g, A.y);
    const b = Math.max(120, c - d + 260), E = Math.max(120, g - f + 200), T = Math.max(0.25, Math.min(1.8, Math.min(R.width / b, R.height / E)));
    k.scale = T, k.offsetX = 70 + (R.width - b * T) / 2 - d * T, k.offsetY = 70 + (R.height - E * T) / 2 - f * T, C.value = k.scale >= 1.15 ? 2 : k.scale >= 0.7 ? 1 : 0, l && (x.value += 1);
  }
  function Ut(l, a) {
    const d = e.value;
    if (!d) return null;
    let c = null, f = 1 / 0;
    for (const g of d.nodes) {
      const b = Math.hypot(g.x - l, g.y - a), E = Math.max(12, g.radius + 5);
      b <= E && b < f && (c = g, f = b);
    }
    return c;
  }
  function Dt(l) {
    const a = l;
    if (!a || typeof a.x != "number" || typeof a.y != "number") return;
    const d = Ut(a.x, a.y);
    if (a.type === "down") {
      O = { x: a.x, y: a.y, id: d?.id ?? null };
      return;
    }
    if (a.type === "move") {
      const c = d?.id ?? null;
      u.value !== c && (u.value = c);
      return;
    }
    if (a.type === "up" && O) {
      const c = Math.hypot(a.x - O.x, a.y - O.y), f = d?.id ?? null, g = O.id;
      if (O = null, c < 7 && f && f === g) {
        m.value = f;
        const b = Date.now();
        j?.id === f && b - j.at < 450 ? (j = null, S.UI.setPopupVisible("main", !1).then(
          () => S.App.navigate({ kind: "page", uuid: f })
        )) : j = { id: f, at: b };
      }
    }
  }
  function zt(l) {
    const a = l;
    if (!a || typeof a.deltaY != "number") return;
    const d = k.scale, c = Math.min(3.2, Math.max(0.25, d * Math.exp(a.deltaY * 15e-4)));
    if (Math.abs(c - d) < 1e-4) return;
    const f = typeof a.x == "number" ? a.x : 0, g = typeof a.y == "number" ? a.y : 0, b = k.offsetX + f * d, E = k.offsetY + g * d;
    k.scale = c, k.offsetX = b - f * c, k.offsetY = E - g * c;
    const T = c >= 1.15 ? 2 : c >= 0.7 ? 1 : 0;
    C.value !== T ? C.value = T : x.value += 1;
  }
  await S.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    x.value;
    const l = e.value, a = [], d = /* @__PURE__ */ new Map();
    if (l) {
      for (const p of l.edges)
        d.has(p.source) || d.set(p.source, /* @__PURE__ */ new Set()), d.has(p.target) || d.set(p.target, /* @__PURE__ */ new Set()), d.get(p.source).add(p.target), d.get(p.target).add(p.source);
      const $ = new Map(l.nodes.map((p) => [p.id, p])), G = [], L = [];
      let st = 0;
      const at = (p, U, D, ae) => {
        p.length && (a.push(y.path({
          key: `${ae}-batch-${st}`,
          x: 0,
          y: 0,
          commands: [...p],
          stroke: U,
          strokeWidth: D
        })), p.length = 0, st += 1);
      }, ct = () => at(G, xn, 1, "edge"), lt = () => at(L, Be, 2, "active-edge"), ee = u.value, ut = ee ? d.get(ee) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Nt = new Set([...l.nodes].sort((p, U) => U.degree - p.degree || p.title.localeCompare(U.title)).slice(0, C.value >= 2 ? 18 : 10).map((p) => p.id));
      for (const p of l.edges) {
        const U = $.get(p.source), D = $.get(p.target);
        if (!U || !D) continue;
        ee !== null && (p.source === ee || p.target === ee) ? (L.push(
          { type: "move", x: U.x, y: U.y },
          { type: "line", x: D.x, y: D.y }
        ), L.length >= 240 && lt()) : (G.push(
          { type: "move", x: U.x, y: U.y },
          { type: "line", x: D.x, y: D.y }
        ), G.length >= 240 && ct());
      }
      ct(), lt();
      const Ht = ut.size <= _n;
      for (const p of l.nodes) {
        const U = p.id === l.centerId, D = p.id === ee || p.id === m.value, ae = ee !== null && ut.has(p.id), ft = ee !== null && !D && !ae, He = Nt.has(p.id), Lt = U || D || ae && Ht || He, Le = U ? At : D ? Be : ae ? It : He ? qt : Cn, Vt = ft ? "#64748b" : Re, Ee = Math.max(3, Math.round(p.radius * 2));
        if (U || D || He) {
          const ce = Ee + (D ? 12 : 8);
          a.push(y.positioned({
            key: `halo-${p.id}`,
            x: p.x - ce / 2,
            y: p.y - ce / 2,
            child: y.circle({ diameter: ce, fill: `${Le}22`, stroke: `${Le}44`, strokeWidth: 1 })
          }));
        }
        if (a.push(y.positioned({
          key: `node-${p.id}`,
          x: p.x - Ee / 2,
          y: p.y - Ee / 2,
          child: y.circle({
            diameter: Ee,
            fill: ft ? "#475569" : Le,
            stroke: D ? "#f8fafc" : "#020617",
            strokeWidth: D ? 2 : 1
          })
        })), Lt) {
          const ce = xt(p.title, 24), dt = Math.max(34, Array.from(ce).length * 7 + 14), gt = l.nodes.find((Gt) => Gt.id === l.centerId), Wt = gt ? p.x > gt.x : !1;
          a.push(y.positioned({
            key: `label-${p.id}`,
            x: U ? p.x - dt / 2 : Wt ? p.x - p.radius - 10 - dt : p.x + p.radius + 10,
            y: U ? p.y + p.radius + 10 : p.y - 11,
            child: y.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: D ? "#0f172af2" : "#020617cc",
              borderColor: D ? `${Be}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [y.text({ content: ce, size: U ? 13 : 11, weight: U || D ? 700 : 500, color: Vt, lineHeight: 15 })])
          }));
        }
      }
    }
    const c = l?.nodes.find(($) => $.id === m.value) ?? null, f = c ? d.get(c.id)?.size ?? 0 : 0, g = n.value || (l ? `${l.nodes.length} shown · ${l.edges.length} links · ${l.totalNodes} connected pages scanned${l.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), b = y.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: $e,
      borderColor: Fe,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      y.row({ gap: 8, cross: "center" }, [
        y.column({ gap: 2, shrink: 1 }, [
          y.text({ content: "Graph View", size: 17, weight: 700, color: Re, lineHeight: 21 }),
          y.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: ke, lineHeight: 14 })
        ]),
        y.button({
          label: r.value === "local" ? "Local" : "Global",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", se();
          }
        })
      ]),
      y.row({ gap: 6, cross: "center" }, [
        y.input({
          value: s.value,
          placeholder: "Filter visible titles…",
          onChange: ($) => {
            s.value = String($?.value ?? "");
          },
          onSubmit: () => void se()
        }),
        y.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void se() })
      ]),
      y.text({ content: g, size: 11, color: n.value ? "#fca5a5" : ke, lineHeight: 15 })
    ]), E = y.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: $e,
      borderColor: Fe,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      ...r.value === "local" ? [y.button({
        label: `Depth ${i.value}`,
        variant: "outline",
        onPress: () => {
          i.value = i.value === 1 ? 2 : 1, se();
        }
      })] : [],
      y.button({ label: "Fit", variant: "outline", onPress: () => void X().then(() => it()) }),
      y.button({ label: "Close", variant: "ghost", onPress: () => void S.UI.setPopupVisible("main", !1) })
    ]), T = ($, G) => y.row({ gap: 7, cross: "center" }, [
      y.circle({ diameter: 8, fill: $ }),
      y.text({ content: G, size: 11, color: ke, lineHeight: 14 })
    ]), A = c ? y.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: $e,
      borderColor: `${Be}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      y.column({ gap: 3 }, [
        y.text({ content: xt(c.title, 38), size: 15, weight: 700, color: Re, lineHeight: 19 }),
        y.text({ content: `${c.degree} references · ${f} visible neighbors`, size: 11, color: ke, lineHeight: 14 })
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
          m.value = null;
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
      T(At, "Current page"),
      T(qt, "Highly connected hub"),
      T(It, "Neighbor of focus"),
      y.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !l || l.nodes.length === 0 ? y.overlay([
      y.column({ background: Pt, heightViewport: 1 }, []),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [b]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [E]) }),
      y.align({ alignment: "center", child: y.column({ gap: 8, padding: 18, width: 360, cross: "center", background: $e, borderColor: Fe, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        y.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: Re, align: "center" }),
        y.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : ke, align: "center", lineHeight: 16 })
      ]) })
    ]) : y.overlay([
      y.canvas({
        children: a,
        background: Pt,
        offsetX: k.offsetX,
        offsetY: k.offsetY,
        scale: k.scale,
        panEnabled: !0,
        onPointer: Dt,
        onWheel: zt,
        onViewport: ($) => {
          const G = $;
          !G || typeof G.offsetX != "number" || (k.offsetX = G.offsetX, k.offsetY = G.offsetY ?? k.offsetY, k.scale = G.scale ?? k.scale);
        }
      }),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [b]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [E]) }),
      y.align({ alignment: "bottom-leading", child: y.column({ padding: 16 }, [A]) })
    ]);
  });
  async function Ne() {
    await S.UI.setPopupVisible("main", !0), await se();
  }
  await S.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    Ne
  ), await S.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    Ne
  ), await S.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    Ne
  ), S.App.onGraphChanged(() => {
    e.value && se();
  });
});
export {
  Tn as run
};
