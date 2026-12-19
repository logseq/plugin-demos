const tt = [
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
const $t = /* @__PURE__ */ new Set([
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
function A(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function i(l) {
    const k = V(l);
    return r += k, (k > 32768 || r > 65536) && o("Resource_limit"), l;
  }
  function s(l, k) {
    if ((++t > 4096 || k > 16 || (r += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || n.has(l)) && o("Invalid_request");
    const U = Array.isArray(l), D = Object.getPrototypeOf(l);
    (U ? D !== Array.prototype : D !== Object.prototype && D !== null) && o("Invalid_request"), n.add(l);
    try {
      const H = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(H).some((Y) => typeof Y != "string") && o("Invalid_request"), U)
        return l.length > 4096 && o("Resource_limit"), Object.keys(H).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (Y, X) => {
          const z = H[String(X)];
          return (!z || !("value" in z)) && o("Invalid_request"), s(z.value, k + 1);
        });
      const G = /* @__PURE__ */ Object.create(null);
      for (const Y of Object.keys(H)) {
        const X = H[Y];
        "value" in X || o("Invalid_request"), X.value !== void 0 && (G[i(Y)] = s(X.value, k + 1));
      }
      return G;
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
    return A(e), e.length || o("Invalid_request"), e;
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function rt(e) {
  if (e === void 0) return !1;
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Bt(e) {
  typeof e != "string" && o("Invalid_request"), A(e);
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
function gt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function Oe(e) {
  const t = A(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function he(e, t = !1) {
  const r = A(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    fe(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function Et(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Rt(e) {
  const t = A(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const k of Object.keys(s))
      (k === "uuid" || k === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(k) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const l = he(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(l).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: Z(s.content),
      properties: l,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function nt(e) {
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), he("properties" in t ? t.properties : {});
}
function fe(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), V(e) > 64 && o("Resource_limit"), e;
}
function Z(e) {
  return typeof e != "string" && o("Invalid_request"), A(e);
}
function Ut(e, t, r = !1) {
  if (e === void 0) return;
  const n = A(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function Dt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > tt.length || t.some((r) => !tt.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), L({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let oe = null, ae = null, $e = !1, ie = !1;
const se = /* @__PURE__ */ new Set(), Be = [], ge = [];
let Ee = 0;
function He(e) {
  return se.add(e), Promise.prototype.then.call(
    e,
    () => se.delete(e),
    () => se.delete(e)
  ), e;
}
class Nt extends Promise {
  then(t, r) {
    return He(super.then(t, r));
  }
}
function d(e) {
  if (!oe) return Promise.reject(new F("Invalid_request"));
  const t = e(oe).catch((r) => {
    throw typeof r == "string" && $t.has(r) ? new F(r) : r;
  });
  return He(t);
}
function Wt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new F("Unsupported")) : $e ? e === void 0 ? Promise.resolve() : Promise.reject(new F("Unsupported")) : new Nt(
    (t, r) => Be.push({ callback: e, resolve: t, reject: r })
  );
}
const Ht = 32, Yt = 8192, Vt = 2048;
let ne = 0;
function Lt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(A(e));
  } catch (t) {
    if (t instanceof F) return `<${t.code}>`;
    throw t;
  }
}
function Gt(e, t) {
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
function Q(e, t) {
  if (ge.length >= Ht) {
    ne++;
    return;
  }
  const r = Gt(
    t.map(Lt).join(" "),
    Vt
  ), n = V(r);
  if (Ee + n > Yt) {
    ne++;
    return;
  }
  Ee += n, ge.push({ level: e, text: r });
}
function ot(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = A({ query: e, inputs: t });
  return d(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Kt(e) {
  const t = A(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return d((r) => r.querySimple(t));
}
const Ye = /* @__PURE__ */ new Map(), Me = /* @__PURE__ */ new Map(), Pe = /* @__PURE__ */ new Map();
function Ft(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Xt(e) {
  return d(
    (t) => t.allocateCallback(
      (r, n) => ve(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function Zt(e, t, r) {
  const n = Ft(e);
  r.set(n, t);
  let i = Me.get(n);
  return i || (i = Xt((s) => {
    const l = Ye.get(n);
    if (l) return l(s);
  }), Me.set(n, i)), i;
}
function pt(e) {
  Ye.delete(e);
  const t = Me.get(e);
  return t ? (Me.delete(e), t) : null;
}
function mt(e) {
  e.length !== 0 && Promise.all(e).then((t) => d((r) => r.releaseCallbacks(t))).catch(
    (t) => Q("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Jt(e, t) {
  const r = Pe.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = pt(i);
      s && n.push(s);
    }
  mt(n);
}
function Qt(e, t) {
  const r = [];
  for (const n of [...Pe.get(e) ?? []])
    if (!t.has(n)) {
      const i = pt(n);
      i && r.push(i);
    }
  for (const [n, i] of t) Ye.set(n, i);
  t.size === 0 ? Pe.delete(e) : Pe.set(e, new Set(t.keys())), mt(r);
}
async function je(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && pe.has(e))
    return await je(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Zt(r, e, n) };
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
      const k = e[l];
      k !== void 0 && (s[l] = await je(k, t + 1, [...r, l], n));
    }
    return s;
  }
  o("Invalid_request");
}
const Ve = /* @__PURE__ */ new Map();
let Re = !1, Ue = !1, De = !1;
function vt() {
  if (Ve.size !== 0) {
    if (!oe) {
      De = !0;
      return;
    }
    Ue = !0, !Re && (Re = !0, He(Promise.resolve().then(er)));
  }
}
async function Le(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await je(await t(), 0, [e], r);
    await d((i) => i.setUiTree(e, n)), Qt(e, r);
  } catch (n) {
    throw Jt(e, r), n;
  }
}
async function er() {
  for (; Ue; ) {
    Ue = !1;
    for (const [e, t] of Ve)
      try {
        await Le(e, t);
      } catch (r) {
        Q("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Re = !1;
}
const pe = /* @__PURE__ */ new WeakSet();
function tr(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, vt());
    }
  };
  return pe.add(r), r;
}
function Te(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), V(e) > 64 && o("Resource_limit"), e;
}
function $(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function M(e, t) {
  return Object.freeze({ type: e, ...t });
}
const v = L({
  text(e) {
    return typeof e == "string" ? M("text", { content: e }) : ($(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), M("text", e));
  },
  button(e) {
    return $(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), M("button", e);
  },
  input(e) {
    return $(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), M("text-input", e);
  },
  checkbox(e) {
    return $(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), M("checkbox", e);
  },
  link(e) {
    return $(e, ["label", "url"]), M("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? M("column", { children: e }) : ($(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), M("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? M("row", { children: e }) : ($(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !pe.has(e.flexWrap) && o("Invalid_request"), M("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return M("grid", { columns: 1, children: e });
    $(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && pe.has(r)) && o("Invalid_request"), M("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return $(e, ["diameter", "fill", "stroke", "strokeWidth"]), M("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return $(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), M("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? M("overlay", { children: e }) : ($(e, ["alignment", "children"]), M("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return $(e, ["alignment", "child"]), M("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return $(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), M("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && pe.has(t)) && o("Invalid_request"), M("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? M("canvas", { children: e }) : ($(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), M("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return $(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return $(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return $(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), M("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return $(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), M("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return $(e, ["tex", "display", "color", "fontSize"]), M("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? M("rich-text", { runs: e }) : ($(e, ["runs"]), M("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return $(e, ["key", "group", "child"]), M("drop-target", e);
  },
  dragSource(e) {
    $(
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
    return $(e, ["uuid", "editable"]), M("block", e);
  }
});
function xe(e, t, r) {
  if (!ie) return Promise.reject(new F("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = A(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), d(
    (s) => s.registerChrome(
      A(i),
      (l, k) => ve(l, async () => (await r(k), []))
    )
  );
}
function it(e) {
  const t = A(e);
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
const ye = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, st = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function J(e, t) {
  return typeof t != "function" && o("Invalid_request"), ye[e].push(t), st[e] ? Promise.resolve() : d(
    (r) => r.subscribeEvent(
      e,
      (n, i) => ve(n, async () => {
        const s = A(i);
        for (const l of ye[e]) await l(s);
        return [];
      })
    )
  ).then(
    () => {
      st[e] = !0;
    },
    (r) => {
      const n = ye[e].indexOf(t);
      throw n >= 0 && ye[e].splice(n, 1), r;
    }
  );
}
const rr = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], nr = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function at(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const k of Object.keys(r))
    ["url", "method", "headers", "body"].includes(k) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), V(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  rr.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const k = Object.entries(r.headers);
    k.length > 32 && o("Resource_limit");
    const U = /* @__PURE__ */ new Set();
    for (const [D, H] of k) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(D) || V(D) > 64 || typeof H != "string" || /[\u0000-\u001f\u007f]/.test(H)) && o("Invalid_request"), V(H) > 2048 && o("Resource_limit");
      const G = D.toLowerCase();
      (nr.has(G) || U.has(G)) && o("Invalid_request"), U.add(G), s[D] = H;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), V(r.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (l.body = r.body), A(l);
}
function or(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), L({
    status: r.status,
    headers: gt(r.headers),
    body: r.body
  });
}
const me = /* @__PURE__ */ new Map();
let ue = null;
function ir(e) {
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
async function sr(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = me.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: gt(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (me.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (me.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function ar() {
  if (!ue) {
    const e = J(
      "network",
      (t) => sr(t)
    );
    ue = e, e.catch(() => {
      ue === e && (ue = null);
    });
  }
  return ue;
}
function cr(e, t) {
  const r = A(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (V(r.key) > 64 || V(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function Ce(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = cr(e, t), i = n.key;
  await d((s) => s.registerSurface(n)), r !== void 0 && (await Le(i, r), Ve.set(i, r));
}
function R(e, ...t) {
  const r = A([e, ...t]);
  return d((n) => n.graphSchema(r));
}
const Ie = /* @__PURE__ */ new Set();
function ct(e) {
  typeof e != "function" && o("Invalid_request"), (!ae?.grantedCapabilities.includes("graph_read") || !ae.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ye.db.length || J("db", async (r) => {
    for (const n of [...Ie])
      Ie.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return Ie.add(t), () => {
    Ie.delete(t);
  };
}
const S = L({
  ready: Wt,
  get baseInfo() {
    return ae || o("Invalid_request"), ae;
  },
  Editor: L({
    getAllTags: () => R("getAllTags"),
    getAllProperties: () => R("getAllProperties"),
    getTagsByName: (e) => R("getTagsByName", e),
    getTag: (e) => R("getTag", x(e)),
    getTagObjects: (e) => R("getTagObjects", x(e)),
    getProperty: (e) => R("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return R("createTag", e, n);
      const i = A(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), fe(s.name);
      return R("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return R("upsertProperty", e, t, r);
    },
    removeProperty: (e) => R("removeProperty", e),
    addBlockTag(e, t) {
      return R("addBlockTag", x(e), x(t));
    },
    removeBlockTag(e, t) {
      return R("removeBlockTag", x(e), x(t));
    },
    addTagProperty(e, t) {
      return R("addTagProperty", x(e), x(t));
    },
    removeTagProperty(e, t) {
      return R("removeTagProperty", x(e), x(t));
    },
    addTagExtends(e, t) {
      return R("addTagExtends", x(e), x(t));
    },
    removeTagExtends(e, t) {
      return R("removeTagExtends", x(e), x(t));
    },
    setPropertyNodeTags(e, t) {
      return R("setPropertyNodeTags", x(e), t);
    },
    addPropertyValueChoices(e, t) {
      return R("addPropertyValueChoices", x(e), t.map(x));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return J("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await d((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = x(e), i = Rt(t), s = Et(r);
      return d((l) => l.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = x(e), i = Z(t), s = nt(r);
      return d(
        (l) => l.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = x(e), i = Z(t), s = nt(r);
      return d(
        (l) => l.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = x(e), n = he(t, !0);
      return d((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = x(e), n = he(t);
      return d((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = x(e), i = Z(t), s = A(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: l = {}, ...k } = s, U = he(l), D = Oe(k);
      return d(
        (H) => H.createBlockWithProperties(n, i, D, U)
      );
    },
    getCurrentPageBlocksTree() {
      return d((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return d((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = x(e), n = Bt(t);
      return d((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = x(e);
      return d((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return d((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), d((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = x(e);
      return d((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = x(e);
      return d((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = x(e);
      return d((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = x(e), i = x(t), s = A(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([l, k]) => !["before", "children"].includes(l) || typeof k != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), d((l) => l.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = Z(e), i = A(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = A(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, l] of Object.entries(i))
        s === "customUUID" ? (typeof l != "string" && o("Invalid_request"), Oe({ customUUID: l })) : s === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return d((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = x(e), n = Z(t);
      return n.trim() || o("Invalid_request"), d((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = x(e);
      return d((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = x(e);
      return d((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = x(e);
      return d((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await d((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await d((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => d((e) => e.getCurrentBlock()),
    getCurrentPage: () => d((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = rt(t), n = x(e);
      return d(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      rt(t) && o("Unsupported");
      const r = x(e);
      return d((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = x(e);
      return d((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = x(e), i = Z(t), s = Oe(r);
      return d((l) => l.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = x(e), i = Z(t), s = A(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const k of Object.keys(s))
        k === "schema" && o("Unsupported"), k !== "properties" && o("Invalid_request");
      const l = "properties" in s ? s.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [k, U] of Object.entries(l))
        fe(k), U !== null && !["string", "number", "boolean"].includes(typeof U) && o("Unsupported");
      return d(
        (k) => k.updateBlock(
          n,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = x(e), s = fe(t), l = A(r);
      if (l === null && o("Invalid_request"), Array.isArray(l) || n?.reset || n?.entityId) {
        const k = A(n ?? {});
        for (const [U, D] of Object.entries(k))
          (!["reset", "entityId"].includes(U) || typeof D != "boolean") && o("Invalid_request");
        return R(
          "assignProperty",
          i,
          s,
          Array.isArray(l) ? l : [l],
          k.reset ?? !1,
          k.entityId ?? !1
        );
      }
      return typeof l != "string" && typeof l != "number" && typeof l != "boolean" && o("Unsupported"), Ut(n, ["reset", "entityId"], !0), d((k) => k.upsertBlockProperty(i, s, l));
    },
    removeBlockProperty(e, t) {
      const r = x(e), n = fe(t);
      return d((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = x(e);
      return d((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return xe("block-context-menu", e, t);
    }
  }),
  DB: L({
    onChanged: ct,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), ct(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((l) => l.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: ot,
    datascriptQuery: ot,
    querySimple: Kt
  }),
  state: tr,
  ui: v,
  useSettingsSchema(e) {
    if (!ie) return Promise.reject(new F("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = A(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return d((r) => r.useSettingsSchema(t));
  },
  Settings: L({
    async all() {
      const e = await d((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await d((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const r = A(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), d((n) => n.updateSetting(e, r));
    }
  }),
  Network: L({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = at(e);
      return or(await d((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = at(e), n = ir(t);
      await ar();
      const i = A(await d((l) => l.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return me.set(s, n), L({
        streamId: s,
        async cancel() {
          me.delete(s), await d((l) => l.networkCancelStream(s));
        }
      });
    }
  }),
  UI: L({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await d((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && o("Invalid_request");
      const i = await d((l) => l.showToast(e, n)), s = A(i);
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
      await Le(r, () => t);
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
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await d((r) => r.setSurfaceVisible(e, t));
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
      await d((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = Te(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await d((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = Te(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await d((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return J("key", e);
    }
  }),
  App: L({
    navigate(e) {
      return d((t) => t.navigate(it(e)));
    },
    openInSidebar(e) {
      return d((t) => t.openInSidebar(it(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return d((e) => e.navigateBack());
    },
    navigateForward() {
      return d((e) => e.navigateForward());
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
      return xe("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return xe("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return xe("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return J("settings", e);
    },
    onThemeModeChanged(e) {
      return J("theme", e);
    },
    onGraphChanged(e) {
      return J("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return J("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = A(await d((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: L({
    registerEditorCommand(e, t) {
      if (!ie) return Promise.reject(new F("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = A(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (V(r.key) > 64 || V(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return d(
        (i) => i.registerEditorCommand(
          n,
          (s) => ve(s, async () => {
            const l = await t();
            return A(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: S });
Object.defineProperty(globalThis, "console", {
  value: L({
    log: (...e) => Q("info", e),
    info: (...e) => Q("info", e),
    warn: (...e) => Q("warn", e),
    error: (...e) => Q("error", e),
    debug: (...e) => Q("debug", e)
  })
});
async function bt() {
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
async function ve(e, t) {
  oe && o("Invalid_request"), oe = e;
  try {
    const r = await t();
    return De && (De = !1, vt()), await bt(), r;
  } finally {
    try {
      for (; ge.length; ) {
        const r = ge.shift();
        await d((n) => n.log(r.level, r.text));
      }
      if (ne) {
        const r = ne;
        ne = 0, await d(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ge.length = 0, Ee = 0, ne = 0, oe = null;
    }
  }
}
async function Ar(e) {
  if (ie && o("Invalid_request"), $e) return [];
  ie = !0;
  try {
    return await ve(e, async () => {
      ae = Dt(await d((r) => r.getPluginInfo())), $e = !0;
      const t = [];
      for (const r of Be.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(ae);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await bt(), [];
    });
  } catch (t) {
    for (const r of Be.splice(0))
      r.reject(t);
    throw t;
  } finally {
    ie = !1;
  }
}
const lr = `[:find ?uuid ?day
  :where
  [?page :block/uuid ?uuid]
  [?page :block/journal-day ?day]]`, ur = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]]`, dr = 48, fr = 96, Ae = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#fb7185", "#22d3ee", "#c084fc", "#f97316"], lt = "#020617", yr = "#0f172ae8", hr = "#334155", ut = "#e2e8f0", K = "#94a3b8", gr = "#2563eb88", re = "#f8fafc", de = "#f59e0b", pr = "#67e8f9";
function mr(e) {
  return (Array.isArray(e) ? e : []).filter(
    (t) => Array.isArray(t) && t.length >= 4 && t.every((r) => typeof r == "string")
  );
}
function vr(e) {
  return (Array.isArray(e) ? e : []).filter(
    (t) => Array.isArray(t) && t.length >= 2 && typeof t[0] == "string" && typeof t[1] == "number" && Number.isFinite(t[1])
  );
}
function ee(e, t = 28) {
  const r = Array.from(e);
  return r.length > t ? `${r.slice(0, Math.max(1, t - 1)).join("")}…` : e;
}
function Ne(e) {
  let t = 2166136261;
  for (let r = 0; r < e.length; r += 1)
    t ^= e.charCodeAt(r), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function br(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0) ?? 0;
    t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function dt(e, t) {
  if (br(e) <= t) return e;
  let r = 0, n = 0;
  for (const i of e) {
    const s = i.codePointAt(0) ?? 0, l = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + l > t) break;
    r += l, n += i.length;
  }
  return e.slice(0, n);
}
function We(e) {
  const t = typeof e.createdAt == "number" && Number.isFinite(e.createdAt) ? e.createdAt : 0, r = typeof e.updatedAt == "number" && Number.isFinite(e.updatedAt) ? e.updatedAt : 0;
  return t > 1e9 ? t : r > 1e9 ? r : 0;
}
function kr(e) {
  if (!Number.isFinite(e) || e <= 0) return 0;
  const t = Math.floor(e / 1e4), r = Math.floor(e % 1e4 / 100), n = Math.floor(e % 100);
  return t < 1e3 || r < 1 || r > 12 || n < 1 || n > 31 ? 0 : Date.UTC(t, r - 1, n);
}
function _e(e, t) {
  const r = t.get(e.uuid);
  return r ? kr(r) : We(e);
}
function wr(e) {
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
function qe(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "unknown error");
}
function ft(e) {
  if (!e) return "unknown time";
  try {
    return new Date(e).toISOString().slice(0, 10);
  } catch {
    return "unknown time";
  }
}
function ze(e, t, r) {
  const n = e[t];
  return typeof n == "string" && n.trim() ? n.trim() : r;
}
function xr(e) {
  if (!/^http:\/\//i.test(e)) return !1;
  let r = e.slice(7).split(/[/?#]/)[0].split("@").pop() ?? "";
  return r.startsWith("[") ? r = r.slice(1, r.indexOf("]")) : (r.match(/:/g) ?? []).length === 1 && (r = r.slice(0, r.indexOf(":"))), r = r.toLowerCase(), !(r === "localhost" || r === "::1" || /^127(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(r));
}
function kt(e, t = [], r = 0) {
  for (const n of e) {
    const i = String(n.content ?? "").trim();
    i && t.push(`${"  ".repeat(Math.min(r, 3))}${i}`), Array.isArray(n.children) && kt(n.children, t, r + 1);
  }
  return t;
}
function Ir(e) {
  return e.replace(/^\s*(TODO|DOING|NOW|LATER|DONE)\s+/i, "").replace(/^[-*+]\s+/, "").replace(/[#>*`]/g, "").replace(/\s+/g, " ").trim();
}
function yt(e, t) {
  const r = `${e.title} ${e.cluster} ${t}`.toLowerCase();
  if (e.journal) return "amber time-comet trail";
  if (/code|software|plugin|system|engine/.test(r)) return "neon crystalline machinery";
  if (/people|person|team|human/.test(r)) return "warm harbor lights";
  if (/project|plan|roadmap|task/.test(r)) return "scaffolded citadel terraces";
  if (/idea|concept|knowledge|graph|note/.test(r)) return "aurora archive mist";
  const n = ["violet nebula reef", "blue starlit archipelago", "emerald floating garden", "copper desert observatory"];
  return n[Ne(e.id) % n.length];
}
function ht(e, t) {
  const r = t.map(Ir).filter((s) => s.length >= 8), n = r[0] ? ee(r[0], 128) : "my terrain is still mostly unwritten starlight", i = r[1] ? ` A quieter echo says: ${ee(r[1], 86)}` : "";
  return `“I am ${ee(e.title, 34)}, keeper of the ${e.cluster} realm. ${n}.${i}”`;
}
S.ready(async () => {
  await S.useSettingsSchema([
    { key: "baseUrl", type: "string", title: "OpenAI-compatible base URL", description: "Optional. Empty uses offline content-derived guide voices." },
    { key: "model", type: "string", title: "Model", default: "llama3.1" },
    { key: "apiKey", type: "string", title: "API key", description: "Optional for hosted providers; local Ollama can leave this empty." }
  ]);
  const e = S.state(null), t = S.state(!1), r = S.state("Scan the graph to terraform your knowledge cosmos."), n = S.state(-0.34), i = S.state(0.52), s = S.state(null), l = S.state(null), k = S.state(1), U = S.state("Select a landmark and its guide will speak from the page content."), D = S.state("offline echo"), H = S.state(!1), G = S.state(0), Y = { width: 1280, height: 820 };
  let X = [], z = null, be = 0, ke = 0, ce = -1;
  async function Ge() {
    try {
      const c = (await S.App.getHostInfo())?.viewport;
      typeof c?.width == "number" && c.width > 0 && (Y.width = c.width), typeof c?.height == "number" && c.height > 0 && (Y.height = c.height);
    } catch {
    }
  }
  function we() {
    const a = Math.max(760, Math.round(Y.width)), c = Math.max(280, Math.round(Y.height)), h = a < 980 ? 236 : 302, p = Math.max(420, a - h - 24);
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
  function wt(a, c) {
    const h = new Map(a.map((y) => [y.id, y])), p = /* @__PURE__ */ new Map();
    for (const y of c)
      p.has(y.source) || p.set(y.source, []), p.has(y.target) || p.set(y.target, []), p.get(y.source).push(y.target), p.get(y.target).push(y.source);
    for (let y = 0; y < 3; y += 1) {
      let _ = !1;
      for (const T of a) {
        const E = /* @__PURE__ */ new Map();
        for (const u of p.get(T.id) ?? []) {
          const b = h.get(u);
          b && E.set(b.cluster, (E.get(b.cluster) ?? 0) + 1);
        }
        const B = [...E.entries()].sort((u, b) => b[1] - u[1] || u[0].localeCompare(b[0]))[0];
        B && B[1] >= 2 && B[0] !== T.cluster && (T.cluster = B[0], _ = !0);
      }
      if (!_) break;
    }
    const I = /* @__PURE__ */ new Map();
    for (const y of a) I.set(y.cluster, (I.get(y.cluster) ?? 0) + 1);
    const f = [...I.entries()].sort((y, _) => _[1] - y[1] || y[0].localeCompare(_[0])).slice(0, 7).map(([y]) => y), w = new Set(f);
    for (const y of a)
      w.has(y.cluster) || (y.cluster = "deep field");
    const g = /* @__PURE__ */ new Map();
    for (const y of a) g.set(y.cluster, (g.get(y.cluster) ?? 0) + 1);
    const q = [...g.keys()].sort((y, _) => (g.get(_) ?? 0) - (g.get(y) ?? 0) || y.localeCompare(_)).map((y, _) => ({ key: y, color: Ae[_ % Ae.length], count: g.get(y) ?? 0 })), O = new Map(q.map((y) => [y.key, y.color]));
    for (const y of a) y.color = O.get(y.cluster) ?? Ae[0];
    return q;
  }
  function xt(a, c, h) {
    const p = /* @__PURE__ */ new Map();
    h.forEach((f, w) => {
      const g = w * 2.399963 + 0.4, j = h.length <= 1 ? 0 : w / (h.length - 1) * 2 - 1, q = Math.sqrt(Math.max(0, 1 - j * j));
      p.set(f.key, {
        x: Math.cos(g) * q * 220,
        y: j * 132,
        z: Math.sin(g) * q * 220
      });
    });
    for (const f of a) {
      const w = p.get(f.cluster) ?? { x: 0, y: 0, z: 0 }, g = Ne(f.id), j = g % 628 / 100, q = 24 + g % 71;
      f.x = w.x + Math.cos(j) * q, f.y = w.y + ((g >>> 8) % 91 - 45), f.z = w.z + Math.sin(j) * q, f.vx = 0, f.vy = 0, f.vz = 0;
    }
    const I = c.map((f) => [a.findIndex((w) => w.id === f.source), a.findIndex((w) => w.id === f.target)]).filter(([f, w]) => f >= 0 && w >= 0);
    for (let f = 0; f < 72; f += 1) {
      const w = 1 - f / 88;
      for (let g = 0; g < a.length; g += 1)
        for (let j = g + 1; j < a.length; j += 1) {
          const q = a[g], O = a[j];
          let y = q.x - O.x, _ = q.y - O.y, T = q.z - O.z, E = y * y + _ * _ + T * T;
          E < 4 && (y = 1, _ = 0.5, T = 0.25, E = 4);
          const B = Math.sqrt(E), u = Math.min(8, 2250 / E * w), b = y / B * u, P = _ / B * u, N = T / B * u;
          q.vx += b, q.vy += P, q.vz += N, O.vx -= b, O.vy -= P, O.vz -= N;
        }
      for (const [g, j] of I) {
        const q = a[g], O = a[j], y = O.x - q.x, _ = O.y - q.y, T = O.z - q.z, E = Math.max(1, Math.sqrt(y * y + _ * _ + T * T)), B = (E - 112) * 0.014 * w, u = y / E * B, b = _ / E * B, P = T / E * B;
        q.vx += u, q.vy += b, q.vz += P, O.vx -= u, O.vy -= b, O.vz -= P;
      }
      for (const g of a) {
        const j = p.get(g.cluster) ?? { x: 0, y: 0, z: 0 };
        g.vx += (j.x - g.x) * 6e-3 * w - g.x * 15e-4, g.vy += (j.y - g.y) * 6e-3 * w - g.y * 15e-4, g.vz += (j.z - g.z) * 6e-3 * w - g.z * 15e-4, g.x += g.vx * 0.58, g.y += g.vy * 0.58, g.z += g.vz * 0.58, g.vx *= 0.62, g.vy *= 0.62, g.vz *= 0.62;
      }
    }
  }
  async function It(a) {
    const c = ++ke;
    H.value = !0, D.value = "gathering echoes", U.value = "The guide is listening to the page…";
    try {
      const h = await S.Editor.getPageBlocksTree(a.id), p = kt(Array.isArray(h) ? h : []).slice(0, 8), I = dt(p.join(`
`), 1800);
      let f = ht(a, p), w = "offline echo";
      const g = await S.Settings.all(), j = ze(g, "baseUrl", "").replace(/\/+$/, ""), q = ze(g, "model", "llama3.1"), O = ze(g, "apiKey", "");
      if (j && !xr(j))
        try {
          const y = await S.Network.fetch({
            url: `${j}/chat/completions`,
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
Atmosphere: ${yt(a, I)}
Notes:
${I || "(no blocks)"}`
                }
              ]
            })
          });
          if (y.status >= 200 && y.status < 300) {
            const T = JSON.parse(y.body).choices?.[0]?.message?.content;
            typeof T == "string" && T.trim() && (f = dt(T.trim(), 700), w = "AI guide");
          }
        } catch {
          w = "offline echo · AI unavailable";
        }
      else j && (w = "offline echo · insecure endpoint rejected");
      if (c !== ke) return;
      U.value = f, D.value = w;
    } catch (h) {
      if (c !== ke) return;
      U.value = ht(a, []), D.value = "offline echo", r.value = `Guide could not read this page: ${qe(h)}`;
    } finally {
      c === ke && (H.value = !1);
    }
  }
  function le(a, c = !0) {
    const h = e.value?.nodes.find((p) => p.id === a);
    h && (s.value = a, l.value = a, c && (r.value = `Traveled to ${h.title}. linked roads are bright; use a destination below to keep walking.`), It(h));
  }
  async function Ke() {
    if (!t.value) {
      t.value = !0, r.value = "Terraforming landmarks, stargate roads, and history comets…";
      try {
        await Ge();
        const a = (await S.Editor.getAllPages()).filter((m) => m?.uuid && (m.title || m.name)), c = mr(await S.DB.q(ur)), h = vr(await S.DB.q(lr)), p = new Map(h.map(([m, C]) => [m, C])), I = new Set(a.map((m) => m.uuid)), f = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Set(), g = [];
        for (const m of c) {
          const [, C, , W] = m;
          if (!I.has(C) || !I.has(W) || C === W) continue;
          const te = C < W ? `${C}|${W}` : `${W}|${C}`;
          w.has(te) || (w.add(te), g.push({ source: C, target: W }), f.set(C, (f.get(C) ?? 0) + 1), f.set(W, (f.get(W) ?? 0) + 1));
        }
        const j = [...a].sort(
          (m, C) => (f.get(C.uuid) ?? 0) - (f.get(m.uuid) ?? 0) || _e(C, p) - _e(m, p) || We(C) - We(m) || String(m.title ?? m.name).localeCompare(String(C.title ?? C.name))
        ).slice(0, dr), q = new Set(j.map((m) => m.uuid)), O = g.filter((m) => q.has(m.source) && q.has(m.target)).slice(0, fr), y = /* @__PURE__ */ new Map();
        for (const m of O)
          y.set(m.source, (y.get(m.source) ?? 0) + 1), y.set(m.target, (y.get(m.target) ?? 0) + 1);
        const _ = j.map((m) => _e(m, p)).filter((m) => m > 0).sort((m, C) => m - C), T = _[0] ?? 0, E = _[_.length - 1] ?? T, B = T && E > T ? (E - T) / Math.max(1, j.length) : 864e5, u = j.map((m, C) => ({
          id: m.uuid,
          title: String(m.title ?? m.name ?? "Untitled"),
          cluster: wr(String(m.title ?? m.name ?? "notes")),
          color: Ae[0],
          createdAt: _e(m, p) || (T ? T + C * B : C * B),
          degree: y.get(m.uuid) ?? 0,
          journal: p.has(m.uuid),
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0
        })), b = wt(u, O);
        xt(u, O, b);
        const P = u.map((m) => m.createdAt).sort((m, C) => m - C);
        e.value = {
          nodes: u,
          edges: O,
          totalPages: a.length,
          totalEdges: g.length,
          minTime: P[0] ?? 0,
          maxTime: P[P.length - 1] ?? 0,
          clusters: b
        }, ce = -1;
        const N = u.find((m) => m.degree > 0) ?? u[0];
        N && le(N.id, !1), r.value = `Terraformed ${u.length}/${a.length} pages into ${b.length} realms. Drag space to orbit; click landmarks or walk their roads.`;
      } catch (a) {
        r.value = `Cosmos scan failed: ${qe(a)}`;
      } finally {
        t.value = !1;
      }
    }
  }
  function At() {
    const a = e.value?.nodes.find((c) => c.id === l.value);
    return a ? { x: a.x, y: a.y, z: a.z } : { x: 0, y: 0, z: 0 };
  }
  function _t(a, c, h) {
    const p = At(), I = a.x - p.x, f = a.y - p.y, w = a.z - p.z, g = Math.cos(i.value), j = Math.sin(i.value), q = Math.cos(n.value), O = Math.sin(n.value), y = I * g + w * j, _ = -I * j + w * g, T = f * q - _ * O, E = f * O + _ * q, B = Math.max(0.42, Math.min(1.42, 500 / (500 + E)));
    return {
      ...a,
      sx: c + y * B,
      sy: h + T * B,
      scale: B,
      radius: Math.max(3, Math.round((a.journal ? 5.2 : 4.2 + Math.min(7, a.degree * 0.9)) * B))
    };
  }
  function qt(a, c) {
    let h = null, p = Number.POSITIVE_INFINITY;
    for (const I of X) {
      const f = Math.sqrt((I.sx - a) ** 2 + (I.sy - c) ** 2);
      f <= Math.max(17, I.radius + 7) && f < p && (h = I, p = f);
    }
    return h;
  }
  function Se(a) {
    const c = we(), h = Math.max(0, Math.min(1, (a - c.railStart) / Math.max(1, c.railEnd - c.railStart)));
    Math.abs(h - k.value) > 4e-3 && (k.value = h);
  }
  function Pt() {
    const a = e.value;
    if (!a) return;
    const c = Math.max(1, a.maxTime - a.minTime), h = a.minTime + c * k.value, p = a.nodes.filter((w) => w.journal), f = [...p.length ? p : a.nodes].sort(
      (w, g) => Math.abs(w.createdAt - h) - Math.abs(g.createdAt - h) || w.title.localeCompare(g.title)
    )[0];
    f && (le(f.id, !1), r.value = `History comet landed on ${f.title} · ${ft(f.createdAt)}.`);
  }
  function jt(a) {
    const c = a;
    if (typeof c.x != "number" || typeof c.y != "number") return;
    const h = we();
    if (c.type === "down") {
      be = 0;
      const p = qt(c.x, c.y);
      if (c.x >= h.railStart - 8 && c.x <= h.railEnd + 8 && Math.abs(c.y - h.railY) <= 9 || !p && c.y >= h.railY - 18) {
        z = { x: c.x, y: c.y, rotX: n.value, rotY: i.value, nodeId: null, mode: "history", moved: !0 }, Se(c.x);
        return;
      }
      z = {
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
    if (z) {
      if (c.type === "move") {
        if (be += 1, z.mode === "history") {
          be % 5 === 0 && Se(c.x);
          return;
        }
        const p = c.x - z.x, I = c.y - z.y;
        Math.abs(p) + Math.abs(I) > 7 && (z.moved = !0), z.moved && be % 5 === 0 && (i.value = z.rotY + p * 8e-3, n.value = Math.max(-1.35, Math.min(1.35, z.rotX + I * 8e-3)));
        return;
      }
      if (c.type === "up" || c.type === "cancel") {
        const p = c.x - z.x, I = c.y - z.y;
        z.mode === "history" ? (Se(c.x), c.type === "up" && Pt()) : z.moved && (i.value = z.rotY + p * 8e-3, n.value = Math.max(-1.35, Math.min(1.35, z.rotX + I * 8e-3))), c.type === "up" && z.nodeId && !z.moved && le(z.nodeId), z = null;
      }
    }
  }
  function Mt() {
    const a = e.value, c = we();
    return a ? a.nodes.map((h) => _t(h, c.centerX, c.centerY)).sort((h, p) => h.scale - p.scale) : [];
  }
  function Fe() {
    const a = e.value, c = a?.nodes.find((h) => h.id === s.value);
    return !a || !c ? [] : a.edges.filter((h) => h.source === c.id || h.target === c.id).map((h) => {
      const p = h.source === c.id ? h.target : h.source;
      return a.nodes.find((I) => I.id === p) ?? null;
    }).filter((h) => h !== null).slice(0, 4);
  }
  function St(a) {
    const c = Fe()[a];
    c && le(c.id);
  }
  function Ot() {
    const a = e.value?.nodes.find((c) => c.id === s.value);
    a && (S.App.navigate({ kind: "page", uuid: a.id }), r.value = `Opened ${a.title}.`);
  }
  function Tt() {
    const a = e.value;
    if (!a) return;
    const c = /* @__PURE__ */ new Map(), h = [];
    for (const I of [...a.nodes].sort((f, w) => w.degree - f.degree || f.title.localeCompare(w.title))) {
      const f = c.get(I.cluster) ?? 0;
      if (!(f >= 2) && (c.set(I.cluster, f + 1), h.push(I), h.length >= 8))
        break;
    }
    if (!h.length) return;
    ce = (ce + 1) % h.length;
    const p = h[ce];
    le(p.id, !1), r.value = `Museum tour ${ce + 1}/${h.length}: ${p.title} · ${p.degree} stargate roads.`;
  }
  async function Ct() {
    try {
      await S.UI.exportSurfacePng("main", "knowledge-cosmos.png"), r.value = "PNG artifact export requested.";
    } catch (a) {
      r.value = `PNG export unavailable: ${qe(a)}`;
    }
  }
  async function zt() {
    try {
      await S.UI.exportSurfaceSvg("main", "knowledge-cosmos.svg"), r.value = "SVG artifact export requested.";
    } catch (a) {
      r.value = `SVG export unavailable: ${qe(a)}`;
    }
  }
  await S.UI.popup(
    { key: "main", title: "Knowledge Cosmos", width: 1, height: 1, chrome: "frameless" },
    () => {
      G.value;
      const a = e.value, c = we(), h = Mt();
      X = h;
      const p = new Map(h.map((u) => [u.id, u])), I = h.find((u) => u.id === s.value) ?? null, f = [];
      for (let u = 0; u < 24; u += 1) {
        const b = Ne(`star-${u}`), P = 24 + b % Math.max(120, c.worldWidth - 48), N = 16 + (b >>> 8) % Math.max(90, c.railY - 80);
        f.push(v.positioned({
          key: `star-${u}`,
          x: P,
          y: N,
          child: v.circle({ diameter: u % 5 === 0 ? 3 : 2, fill: u % 4 === 0 ? "#e0f2fe99" : "#94a3b866" })
        }));
      }
      if (f.push(v.path({
        key: "horizon-near",
        x: 0,
        y: 0,
        commands: [
          { type: "move", x: 0, y: c.railY - 42 },
          { type: "cubic", x1: Math.round(c.worldWidth * 0.25), y1: c.railY - 86, x2: Math.round(c.worldWidth * 0.55), y2: c.railY - 4, x: c.worldWidth, y: c.railY - 54 }
        ],
        stroke: "#164e6338",
        strokeWidth: 22
      })), f.push(v.path({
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
          const b = p.get(u.source), P = p.get(u.target);
          if (!b || !P) continue;
          const N = I && (u.source === I.id || u.target === I.id), m = (b.sx + P.sx) / 2, C = (b.sy + P.sy) / 2, W = P.sx - b.sx, te = P.sy - b.sy, Ze = Math.max(1, Math.sqrt(W * W + te * te)), Je = N ? 42 : 25, Qe = Math.round(m - te / Ze * Je), et = Math.round(C + W / Ze * Je);
          f.push(v.path({
            key: `road-${u.source}-${u.target}`,
            x: 0,
            y: 0,
            commands: [
              { type: "move", x: Math.round(b.sx), y: Math.round(b.sy) },
              { type: "cubic", x1: Qe, y1: et, x2: Qe, y2: et, x: Math.round(P.sx), y: Math.round(P.sy) }
            ],
            stroke: N ? `${pr}dd` : gr,
            strokeWidth: N ? 2 : 1
          }));
        }
      const w = [...h].sort((u, b) => b.degree - u.degree || u.title.localeCompare(b.title)).slice(0, 8), g = new Set(w.map((u) => u.id));
      I && g.add(I.id);
      const j = new Set(w.slice(0, 6).map((u) => u.id));
      for (const u of h) {
        const b = u.id === s.value, P = I && !b && !a?.edges.some(
          (W) => W.source === I.id && W.target === u.id || W.target === I.id && W.source === u.id
        ), N = P ? "55" : "ff", m = Math.max(4, u.radius * 2 + (b ? 16 : 9));
        f.push(v.positioned({
          key: `halo-${u.id}`,
          x: Math.round(u.sx - m / 2),
          y: Math.round(u.sy - m / 2),
          child: v.circle({
            diameter: m,
            fill: `${u.journal ? de : u.color}${P ? "18" : b ? "55" : "2e"}`,
            stroke: b ? re : `${u.color}${P ? "30" : "77"}`,
            strokeWidth: b ? 2 : 1
          })
        })), u.journal && f.push(v.path({
          key: `comet-tail-${u.id}`,
          x: 0,
          y: 0,
          commands: [
            { type: "move", x: Math.round(u.sx - u.radius * 4), y: Math.round(u.sy + u.radius * 2) },
            { type: "line", x: Math.round(u.sx - 1), y: Math.round(u.sy + 1) }
          ],
          stroke: `${de}${P ? "30" : "88"}`,
          strokeWidth: Math.max(1, Math.round(u.scale * 2))
        }));
        const C = Math.max(3, u.radius * 2);
        f.push(v.positioned({
          key: `landmark-${u.id}`,
          x: Math.round(u.sx - u.radius),
          y: Math.round(u.sy - u.radius),
          child: v.circle({
            diameter: C,
            fill: `${u.journal ? de : u.color}${N}`,
            stroke: b ? re : "#020617",
            strokeWidth: b ? 2 : 1
          })
        })), !u.journal && j.has(u.id) && f.push(v.positioned({
          key: `beacon-${u.id}`,
          x: Math.round(u.sx - 2),
          y: Math.round(u.sy - u.radius - 9),
          child: v.column({ width: 4, height: 8, background: b ? re : "#e0f2fe", cornerRadius: 1 }, [])
        })), g.has(u.id) && u.scale > 0.46 && f.push(v.positioned({
          key: `label-${u.id}`,
          x: Math.round(u.sx + u.radius + 5),
          y: Math.round(u.sy - 8),
          child: v.text({ content: ee(u.title, 22), size: b ? 12 : 10, weight: b ? 760 : 560, color: b ? re : P ? "#64748b" : K, lineHeight: 14 })
        }));
      }
      const q = c.railEnd - c.railStart, O = c.railStart + q * k.value;
      if (f.push(v.path({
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
        const u = a.nodes.filter((P) => P.journal).sort((P, N) => P.createdAt - N.createdAt), b = Math.max(1, a.maxTime - a.minTime);
        for (const P of u.slice(0, 9)) {
          const N = c.railStart + q * Math.max(0, Math.min(1, (P.createdAt - a.minTime) / b));
          f.push(v.positioned({
            key: `history-tick-${P.id}`,
            x: Math.round(N - 2),
            y: c.railY - 2,
            child: v.circle({ diameter: 4, fill: P.id === s.value ? re : de, stroke: lt, strokeWidth: 1 })
          }));
        }
      }
      f.push(v.positioned({
        key: "history-knob",
        x: Math.round(O - 7),
        y: c.railY - 7,
        child: v.circle({ diameter: 14, fill: re, stroke: de, strokeWidth: 2 })
      }));
      const y = a ? a.minTime + Math.max(1, a.maxTime - a.minTime) * k.value : 0;
      f.push(v.positioned({
        key: "history-caption",
        x: c.railStart,
        y: c.railY + 14,
        child: v.text({
          content: a ? `history comets · ${ft(y)} · release to travel` : "history comets",
          size: 11,
          weight: 650,
          color: K,
          lineHeight: 15
        })
      }));
      const _ = a?.nodes.find((u) => u.id === s.value) ?? null, T = Fe(), E = U.value, B = v.column({ gap: 9, padding: 14, widthViewport: 0.23, background: yr, borderColor: hr, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        v.text({ content: "Knowledge Cosmos", size: 18, weight: 800, color: ut, lineHeight: 24 }),
        v.text({ content: r.value, size: 11, color: r.value.includes("failed") || r.value.includes("unavailable") ? "#fca5a5" : K, lineHeight: 15 }),
        v.row({ gap: 6, flexWrap: !0 }, [
          v.button({ label: t.value ? "Scanning…" : "Scan", variant: "primary", onPress: () => void Ke() }),
          v.button({ label: "Next hub", variant: "outline", onPress: Tt }),
          v.button({
            label: "Reset orbit",
            variant: "outline",
            onPress: () => {
              n.value = -0.34, i.value = 0.52, l.value = null;
            }
          }),
          v.button({ label: "Close", variant: "ghost", onPress: () => void S.UI.setPopupVisible("main", !1) })
        ]),
        v.row({ gap: 6, flexWrap: !0 }, [
          v.button({ label: "PNG", variant: "outline", onPress: () => void Ct() }),
          v.button({ label: "SVG", variant: "outline", onPress: () => void zt() })
        ]),
        v.text({
          content: a ? `${a.nodes.length}/${a.totalPages} landmarks · ${a.edges.length}/${a.totalEdges} roads · drag to orbit · click to travel` : "No cosmos yet",
          size: 11,
          weight: 650,
          color: ut,
          lineHeight: 15
        }),
        v.text({ content: "MUSEUM GUIDE", size: 10, weight: 800, color: K }),
        v.text({ content: _ ? ee(_.title, 34) : "Click a landmark in the cosmos.", size: 13, weight: 720, color: _ ? _.color : K, lineHeight: 17 }),
        v.text({
          content: _ ? `${_.cluster} realm · ${_.degree} roads · ${_.journal ? "history comet" : yt(_, "")}` : "Pages become landmarks; journals become comets.",
          size: 11,
          color: K,
          lineHeight: 15
        }),
        v.text({ content: H.value ? "The guide is listening…" : ee(E, 280), size: 11, color: "#c4b5fd", lineHeight: 16 }),
        v.text({ content: `voice: ${D.value}`, size: 10, color: K, lineHeight: 13 }),
        ...T.length ? [v.text({ content: "WALK A STARGATE ROAD", size: 10, weight: 800, color: K })] : [],
        ...T.map((u, b) => v.row({ gap: 7, cross: "center" }, [
          v.button({
            label: "Walk",
            variant: "outline",
            onPress: () => St(b)
          }),
          v.text({ content: `→ ${ee(u.title, 24)}`, size: 11, weight: 650, color: K, lineHeight: 15 })
        ])),
        v.button({ label: "Open page", variant: "primary", onPress: Ot })
      ]);
      return v.overlay([
        v.canvas({
          children: f,
          background: lt,
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          panEnabled: !1,
          onPointer: jt
        }),
        v.align({ alignment: "top-trailing", child: v.column({ padding: 12 }, [v.scroll(B)]) })
      ]);
    }
  );
  async function Xe() {
    const a = Y.width, c = Y.height;
    await Ge(), (Y.width !== a || Y.height !== c) && (G.value += 1), await S.UI.setPopupVisible("main", !0), e.value || await Ke();
  }
  await S.App.registerToolbarItem(
    { key: "knowledge-cosmos", label: "Open Knowledge Cosmos", icon: "library" },
    Xe
  ), await S.App.registerCommandPalette(
    { key: "knowledge-cosmos-open", label: "Knowledge Cosmos: open museum" },
    Xe
  ), S.App.onGraphChanged(() => {
    e.value && (r.value = "Graph changed. Scan again to terraform the latest cosmos.");
  });
});
export {
  Ar as run
};
