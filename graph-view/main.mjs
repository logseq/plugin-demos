const kt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class ae extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const rn = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new ae(e);
}
function Z(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function A(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(l) {
    const w = Z(l);
    return n += w, (w > 32768 || n > 65536) && o("Resource_limit"), l;
  }
  function a(l, w) {
    if ((++t > 4096 || w > 16 || (n += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || r.has(l)) && o("Invalid_request");
    const q = Array.isArray(l), j = Object.getPrototypeOf(l);
    (q ? j !== Array.prototype : j !== Object.prototype && j !== null) && o("Invalid_request"), r.add(l);
    try {
      const _ = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(_).some((U) => typeof U != "string") && o("Invalid_request"), q)
        return l.length > 4096 && o("Resource_limit"), Object.keys(_).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (U, M) => {
          const V = _[String(M)];
          return (!V || !("value" in V)) && o("Invalid_request"), a(V.value, w + 1);
        });
      const F = /* @__PURE__ */ Object.create(null);
      for (const U of Object.keys(_)) {
        const M = _[U];
        "value" in M || o("Invalid_request"), M.value !== void 0 && (F[i(U)] = a(M.value, w + 1));
      }
      return F;
    } finally {
      r.delete(l);
    }
  }
  return a(e, 0);
}
function I(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return A(e), e.length || o("Invalid_request"), e;
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function _t(e) {
  if (e === void 0) return !1;
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function on(e) {
  typeof e != "string" && o("Invalid_request"), A(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function J(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Bt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function et(e) {
  const t = A(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function Te(e, t = !1) {
  const n = A(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, a] of r)
    Oe(i), a === null ? t || o("Invalid_request") : typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function sn(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function an(e) {
  const t = A(e);
  let n = 0, r = 0;
  const i = (a) => {
    ++n > 32 && o("Resource_limit"), (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request");
    for (const w of Object.keys(a))
      (w === "uuid" || w === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(w) || o("Invalid_request");
    typeof a.content != "string" && o("Invalid_request");
    const l = Te(
      "properties" in a ? a.properties : {}
    );
    return r += Object.keys(l).length, r > 32 && o("Resource_limit"), "children" in a && !Array.isArray(a.children) && o("Invalid_request"), {
      content: ue(a.content),
      properties: l,
      children: Array.isArray(a.children) ? a.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function It(e) {
  const t = A(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), Te("properties" in t ? t.properties : {});
}
function Oe(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), Z(e) > 64 && o("Resource_limit"), e;
}
function ue(e) {
  return typeof e != "string" && o("Invalid_request"), A(e);
}
function cn(e, t, n = !1) {
  if (e === void 0) return;
  const r = A(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, a] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof a != "boolean" && o("Invalid_request"), (!n || a !== !1) && o("Unsupported");
}
function ln(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > kt.length || t.some((n) => !kt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), J({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let Ie = null, Se = null, ot = !1, Ae = !1;
const Pe = /* @__PURE__ */ new Set(), it = [], Be = [];
let st = 0;
function ut(e) {
  return Pe.add(e), Promise.prototype.then.call(
    e,
    () => Pe.delete(e),
    () => Pe.delete(e)
  ), e;
}
class un extends Promise {
  then(t, n) {
    return ut(super.then(t, n));
  }
}
function y(e) {
  if (!Ie) return Promise.reject(new ae("Invalid_request"));
  const t = e(Ie).catch((n) => {
    throw typeof n == "string" && rn.has(n) ? new ae(n) : n;
  });
  return ut(t);
}
function fn(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new ae("Unsupported")) : ot ? e === void 0 ? Promise.resolve() : Promise.reject(new ae("Unsupported")) : new un(
    (t, n) => it.push({ callback: e, resolve: t, reject: n })
  );
}
const dn = 32, gn = 8192, hn = 2048;
let _e = 0;
function yn(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(A(e));
  } catch (t) {
    if (t instanceof ae) return `<${t.code}>`;
    throw t;
  }
}
function pn(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const a = i.codePointAt(0);
    if (a >= 55296 && a <= 57343) continue;
    const l = a < 128 ? 1 : a < 2048 ? 2 : a < 65536 ? 3 : 4;
    if (n + l > t) break;
    r += i, n += l;
  }
  return r;
}
function ye(e, t) {
  if (Be.length >= dn) {
    _e++;
    return;
  }
  const n = pn(
    t.map(yn).join(" "),
    hn
  ), r = Z(n);
  if (st + r > gn) {
    _e++;
    return;
  }
  st += r, Be.push({ level: e, text: n });
}
function At(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = A({ query: e, inputs: t });
  return y(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function bn(e) {
  const t = A(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return y((n) => n.querySimple(t));
}
const ft = /* @__PURE__ */ new Map(), Ye = /* @__PURE__ */ new Map(), Ge = /* @__PURE__ */ new Map();
function mn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function wn(e) {
  return y(
    (t) => t.allocateCallback(
      (n, r) => Ue(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function vn(e, t, n) {
  const r = mn(e);
  n.set(r, t);
  let i = Ye.get(r);
  return i || (i = wn((a) => {
    const l = ft.get(r);
    if (l) return l(a);
  }), Ye.set(r, i)), i;
}
function Rt(e) {
  ft.delete(e);
  const t = Ye.get(e);
  return t ? (Ye.delete(e), t) : null;
}
function Dt(e) {
  e.length !== 0 && Promise.all(e).then((t) => y((n) => n.releaseCallbacks(t))).catch(
    (t) => ye("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function kn(e, t) {
  const n = Ge.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const a = Rt(i);
      a && r.push(a);
    }
  Dt(r);
}
function _n(e, t) {
  const n = [];
  for (const r of [...Ge.get(e) ?? []])
    if (!t.has(r)) {
      const i = Rt(r);
      i && n.push(i);
    }
  for (const [r, i] of t) ft.set(r, i);
  t.size === 0 ? Ge.delete(e) : Ge.set(e, new Set(t.keys())), Dt(n);
}
async function Xe(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Re.has(e))
    return await Xe(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await vn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return Z(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let a = 0; a < e.length; a++)
      i.push(await Xe(e[a], t + 1, [...n, String(a)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const a = /* @__PURE__ */ Object.create(null);
    for (const l of Object.keys(e)) {
      Z(l) > 128 && o("Resource_limit");
      const w = e[l];
      w !== void 0 && (a[l] = await Xe(w, t + 1, [...n, l], r));
    }
    return a;
  }
  o("Invalid_request");
}
const dt = /* @__PURE__ */ new Map();
let at = !1, ct = !1, lt = !1;
function Ut() {
  if (dt.size !== 0) {
    if (!Ie) {
      lt = !0;
      return;
    }
    ct = !0, !at && (at = !0, ut(Promise.resolve().then(In)));
  }
}
async function gt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Xe(await t(), 0, [e], n);
    await y((i) => i.setUiTree(e, r)), _n(e, n);
  } catch (r) {
    throw kn(e, n), r;
  }
}
async function In() {
  for (; ct; ) {
    ct = !1;
    for (const [e, t] of dt)
      try {
        await gt(e, t);
      } catch (n) {
        ye("error", [n instanceof Error ? n : String(n)]);
      }
  }
  at = !1;
}
const Re = /* @__PURE__ */ new WeakSet();
function An(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Ut());
    }
  };
  return Re.add(n), n;
}
function tt(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), Z(e) > 64 && o("Resource_limit"), e;
}
function N(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function C(e, t) {
  return Object.freeze({ type: e, ...t });
}
const p = J({
  text(e) {
    return typeof e == "string" ? C("text", { content: e }) : (N(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), C("text", e));
  },
  button(e) {
    return N(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), C("button", e);
  },
  input(e) {
    return N(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), C("text-input", e);
  },
  checkbox(e) {
    return N(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), C("checkbox", e);
  },
  link(e) {
    return N(e, ["label", "url"]), C("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? C("column", { children: e }) : (N(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), C("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? C("row", { children: e }) : (N(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Re.has(e.flexWrap) && o("Invalid_request"), C("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return C("grid", { columns: 1, children: e });
    N(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Re.has(n)) && o("Invalid_request"), C("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return N(e, ["diameter", "fill", "stroke", "strokeWidth"]), C("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return N(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), C("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? C("overlay", { children: e }) : (N(e, ["alignment", "children"]), C("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return N(e, ["alignment", "child"]), C("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return N(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), C("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Re.has(t)) && o("Invalid_request"), C("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return C("divider", {});
  },
  spacer(e) {
    return C("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return C("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? C("canvas", { children: e }) : (N(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "zoomEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || e.zoomEnabled !== void 0 && typeof e.zoomEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), C("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return N(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return N(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return N(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), C("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return N(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), C("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return N(e, ["tex", "display", "color", "fontSize"]), C("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? C("rich-text", { runs: e }) : (N(e, ["runs"]), C("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return N(e, ["key", "group", "child"]), C("drop-target", e);
  },
  dragSource(e) {
    N(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return C("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return N(e, ["uuid", "editable"]), C("block", e);
  }
});
function ze(e, t, n) {
  if (!Ae) return Promise.reject(new ae("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = A(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), y(
    (a) => a.registerChrome(
      A(i),
      (l, w) => Ue(l, async () => (await n(w), []))
    )
  );
}
function Pt(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t.kind, r = Object.keys(t);
  if (n === "page") {
    const i = t.title, a = t.uuid;
    if (typeof i == "string" && i.length > 0 && r.length === 2)
      return { kind: n, title: i };
    if (typeof a == "string" && r.length === 2) return { kind: n, uuid: a };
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
const Me = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, qt = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function fe(e, t) {
  return typeof t != "function" && o("Invalid_request"), Me[e].push(t), qt[e] ? Promise.resolve() : y(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Ue(r, async () => {
        const a = A(i);
        for (const l of Me[e]) await l(a);
        return [];
      })
    )
  ).then(
    () => {
      qt[e] = !0;
    },
    (n) => {
      const r = Me[e].indexOf(t);
      throw r >= 0 && Me[e].splice(r, 1), n;
    }
  );
}
const Pn = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], qn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function St(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const w of Object.keys(n))
    ["url", "method", "headers", "body"].includes(w) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), Z(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Pn.includes(i) || o("Invalid_request");
  const a = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const w = Object.entries(n.headers);
    w.length > 32 && o("Resource_limit");
    const q = /* @__PURE__ */ new Set();
    for (const [j, _] of w) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(j) || Z(j) > 64 || typeof _ != "string" || /[\u0000-\u001f\u007f]/.test(_)) && o("Invalid_request"), Z(_) > 2048 && o("Resource_limit");
      const F = j.toLowerCase();
      (qn.has(F) || q.has(F)) && o("Invalid_request"), q.add(F), a[j] = _;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), Z(n.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: n.url, method: i, headers: a };
  return typeof n.body == "string" && (l.body = n.body), A(l);
}
function Sn(e) {
  const t = A(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), J({
    status: n.status,
    headers: Bt(n.headers),
    body: n.body
  });
}
const De = /* @__PURE__ */ new Map();
let je = null;
function xn(e) {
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
async function Cn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = De.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Bt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (De.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (De.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function jn() {
  if (!je) {
    const e = fe(
      "network",
      (t) => Cn(t)
    );
    je = e, e.catch(() => {
      je === e && (je = null);
    });
  }
  return je;
}
function En(e, t) {
  const n = A(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((a) => !r.includes(a)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (Z(n.key) > 64 || Z(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function nt(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = En(e, t), i = r.key;
  await y((a) => a.registerSurface(r)), n !== void 0 && (await gt(i, n), dt.set(i, n));
}
function W(e, ...t) {
  const n = A([e, ...t]);
  return y((r) => r.graphSchema(n));
}
const Le = /* @__PURE__ */ new Set();
function xt(e) {
  typeof e != "function" && o("Invalid_request"), (!Se?.grantedCapabilities.includes("graph_read") || !Se.grantedCapabilities.includes("db_query")) && o("Permission_denied"), Me.db.length || fe("db", async (n) => {
    for (const r of [...Le])
      Le.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Le.add(t), () => {
    Le.delete(t);
  };
}
const O = J({
  ready: fn,
  get baseInfo() {
    return Se || o("Invalid_request"), Se;
  },
  Editor: J({
    getAllTags: () => W("getAllTags"),
    getAllProperties: () => W("getAllProperties"),
    getTagsByName: (e) => W("getTagsByName", e),
    getTag: (e) => W("getTag", I(e)),
    getTagObjects: (e) => W("getTagObjects", I(e)),
    getProperty: (e) => W("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return W("createTag", e, r);
      const i = A(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const a of i)
        (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Oe(a.name);
      return W("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return W("upsertProperty", e, t, n);
    },
    removeProperty: (e) => W("removeProperty", e),
    addBlockTag(e, t) {
      return W("addBlockTag", I(e), I(t));
    },
    removeBlockTag(e, t) {
      return W("removeBlockTag", I(e), I(t));
    },
    addTagProperty(e, t) {
      return W("addTagProperty", I(e), I(t));
    },
    removeTagProperty(e, t) {
      return W("removeTagProperty", I(e), I(t));
    },
    addTagExtends(e, t) {
      return W("addTagExtends", I(e), I(t));
    },
    removeTagExtends(e, t) {
      return W("removeTagExtends", I(e), I(t));
    },
    setPropertyNodeTags(e, t) {
      return W("setPropertyNodeTags", I(e), t);
    },
    addPropertyValueChoices(e, t) {
      return W("addPropertyValueChoices", I(e), t.map(I));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return fe("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await y((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = I(e), i = an(t), a = sn(n);
      return y((l) => l.insertBatchBlock(r, i, a));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = I(e), i = ue(t), a = It(n);
      return y(
        (l) => l.insertPageBlock(r, i, "prepend", a)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = I(e), i = ue(t), a = It(n);
      return y(
        (l) => l.insertPageBlock(r, i, "append", a)
      );
    },
    patchBlockProperties(e, t) {
      const n = I(e), r = Te(t, !0);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = I(e), r = Te(t);
      return y((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = I(e), i = ue(t), a = A(n);
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request");
      const { properties: l = {}, ...w } = a, q = Te(l), j = et(w);
      return y(
        (_) => _.createBlockWithProperties(r, i, j, q)
      );
    },
    getCurrentPageBlocksTree() {
      return y((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return y((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = I(e), r = on(t);
      return y((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = I(e);
      return y((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return y((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), y((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = I(e);
      return y((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = I(e);
      return y((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = I(e);
      return y((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = I(e), i = I(t), a = A(n);
      return (!a || typeof a != "object" || Array.isArray(a) || Object.entries(a).some(
        ([l, w]) => !["before", "children"].includes(l) || typeof w != "boolean"
      ) || a.before && a.children) && o("Invalid_request"), y((l) => l.moveBlock(r, i, a));
    },
    createPage(e, t, n = {}) {
      const r = ue(e), i = A(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const a = A(t);
        (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [a, l] of Object.entries(i))
        a === "customUUID" ? (typeof l != "string" && o("Invalid_request"), et({ customUUID: l })) : a === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(a) ? o("Unsupported") : o("Invalid_request");
      return y((a) => a.createPage(r, i));
    },
    renamePage(e, t) {
      const n = I(e), r = ue(t);
      return r.trim() || o("Invalid_request"), y((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = I(e);
      return y((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = I(e);
      return y((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = I(e);
      return y((n) => n.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await y((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await y((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => y((e) => e.getCurrentBlock()),
    getCurrentPage: () => y((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const n = _t(t), r = I(e);
      return y(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      _t(t) && o("Unsupported");
      const n = I(e);
      return y((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = I(e);
      return y((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = I(e), i = ue(t), a = et(n);
      return y((l) => l.insertBlock(r, i, a));
    },
    updateBlock(e, t, n = {}) {
      const r = I(e), i = ue(t), a = A(n);
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request");
      for (const w of Object.keys(a))
        w === "schema" && o("Unsupported"), w !== "properties" && o("Invalid_request");
      const l = "properties" in a ? a.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [w, q] of Object.entries(l))
        Oe(w), q !== null && !["string", "number", "boolean"].includes(typeof q) && o("Unsupported");
      return y(
        (w) => w.updateBlock(
          r,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = I(e), a = Oe(t), l = A(n);
      if (l === null && o("Invalid_request"), Array.isArray(l) || r?.reset || r?.entityId) {
        const w = A(r ?? {});
        for (const [q, j] of Object.entries(w))
          (!["reset", "entityId"].includes(q) || typeof j != "boolean") && o("Invalid_request");
        return W(
          "assignProperty",
          i,
          a,
          Array.isArray(l) ? l : [l],
          w.reset ?? !1,
          w.entityId ?? !1
        );
      }
      return typeof l != "string" && typeof l != "number" && typeof l != "boolean" && o("Unsupported"), cn(r, ["reset", "entityId"], !0), y((w) => w.upsertBlockProperty(i, a, l));
    },
    removeBlockProperty(e, t) {
      const n = I(e), r = Oe(t);
      return y((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = I(e);
      return y((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ze("block-context-menu", e, t);
    }
  }),
  DB: J({
    onChanged: xt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), xt(({ blocks: n, txData: r, txMeta: i }) => {
        const a = n.find((l) => l.uuid === e);
        if (a) return t(a, r, i);
      });
    },
    q: At,
    datascriptQuery: At,
    querySimple: bn
  }),
  state: An,
  ui: p,
  useSettingsSchema(e) {
    if (!Ae) return Promise.reject(new ae("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = A(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return y((n) => n.useSettingsSchema(t));
  },
  Settings: J({
    async all() {
      const e = await y((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await y((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = A(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), y((r) => r.updateSetting(e, n));
    }
  }),
  Network: J({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = St(e);
      return Sn(await y((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = St(e), r = xn(t);
      await jn();
      const i = A(await y((l) => l.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const a = i.streamId;
      return De.set(a, r), J({
        streamId: a,
        async cancel() {
          De.delete(a), await y((l) => l.networkCancelStream(a));
        }
      });
    }
  }),
  UI: J({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await y((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await y((l) => l.showToast(e, r)), a = A(i);
      return typeof a.key == "string" ? a.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return nt("panel", e, t);
    },
    async setTree(e, t) {
      const n = tt(e);
      await gt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), nt("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), nt("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await y((n) => n.setSurfaceVisible(e, t));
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
      await y((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = tt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = tt(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await y((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return fe("key", e);
    }
  }),
  App: J({
    navigate(e) {
      return y((t) => t.navigate(Pt(e)));
    },
    openInSidebar(e) {
      return y((t) => t.openInSidebar(Pt(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return y((e) => e.navigateBack());
    },
    navigateForward() {
      return y((e) => e.navigateForward());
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
      return ze("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ze("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ze("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return fe("settings", e);
    },
    onThemeModeChanged(e) {
      return fe("theme", e);
    },
    onGraphChanged(e) {
      return fe("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return fe("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = A(await y((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: J({
    registerEditorCommand(e, t) {
      if (!Ae) return Promise.reject(new ae("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = A(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const a = i.codePointAt(0);
        return a < 32 || a >= 127 && a <= 159;
      })) && o("Invalid_request"), (Z(n.key) > 64 || Z(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return y(
        (i) => i.registerEditorCommand(
          r,
          (a) => Ue(a, async () => {
            const l = await t();
            return A(l), l;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: O });
Object.defineProperty(globalThis, "console", {
  value: J({
    log: (...e) => ye("info", e),
    info: (...e) => ye("info", e),
    warn: (...e) => ye("warn", e),
    error: (...e) => ye("error", e),
    debug: (...e) => ye("debug", e)
  })
});
async function Ht() {
  for (; ; ) {
    for (; Pe.size; ) await Promise.allSettled([...Pe]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Pe.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function Ue(e, t) {
  Ie && o("Invalid_request"), Ie = e;
  try {
    const n = await t();
    return lt && (lt = !1, Ut()), await Ht(), n;
  } finally {
    try {
      for (; Be.length; ) {
        const n = Be.shift();
        await y((r) => r.log(n.level, n.text));
      }
      if (_e) {
        const n = _e;
        _e = 0, await y(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      Be.length = 0, st = 0, _e = 0, Ie = null;
    }
  }
}
async function Fn(e) {
  if (Ae && o("Invalid_request"), ot) return [];
  Ae = !0;
  try {
    return await Ue(e, async () => {
      Se = ln(await y((n) => n.getPluginInfo())), ot = !0;
      const t = [];
      for (const n of it.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(Se);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Ht(), [];
    });
  } catch (t) {
    for (const n of it.splice(0))
      n.reject(t);
    throw t;
  } finally {
    Ae = !1;
  }
}
const qe = 96, pe = 180, On = 24, Mn = 360, Tn = 64, Nt = 24, Bn = 640, Rn = 320, Ct = 240, Dn = 1120, Un = 680, Hn = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, Nn = "#33415566", Ve = "#7dd3fc", $n = "#22d3ee", jt = "#c4b5fd", Et = "#fbbf24", Ot = "#f472b6", We = "#e2e8f0", Ee = "#94a3b8", Mt = "#020617", Fe = "#0f172acc", rt = "#33415580";
function ke(e) {
  return typeof e == "string" ? e : "";
}
function Tt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function zn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Ln(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function $t(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function Vn(e, t, n, r) {
  const i = e.length, a = Ln(zn(e.join("|"))), l = /* @__PURE__ */ new Map();
  e.forEach((S, L) => l.set(S, L));
  const w = [...e].sort((S, L) => (t[L] ?? 0) - (t[S] ?? 0) || S.localeCompare(L)), q = r && l.has(r) ? r : "", j = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), _ = w.filter((S) => S !== q).slice(0, j), F = new Set(_), U = /* @__PURE__ */ new Map();
  _.forEach((S, L) => {
    U.set(S, Math.PI * 2 * L / Math.max(1, _.length) - Math.PI / 2);
  });
  const M = /* @__PURE__ */ new Map();
  for (const S of n)
    M.has(S.source) || M.set(S.source, []), M.has(S.target) || M.set(S.target, []), M.get(S.source).push(S.target), M.get(S.target).push(S.source);
  const V = 150 + Math.sqrt(i) * 10, de = 285 + Math.sqrt(i) * 15;
  return e.map((S, L) => {
    let ce = 0, X = 0;
    if (S !== q)
      if (F.has(S)) {
        const ee = U.get(S) ?? 0;
        ce = Math.cos(ee) * V, X = Math.sin(ee) * V;
      } else {
        const ee = M.get(S) ?? [];
        let te = "", v = -1;
        for (const K of ee) {
          const ge = t[K] ?? 0;
          U.has(K) && ge > v && (te = K, v = ge);
        }
        const P = te ? U.get(te) ?? 0 : Math.PI * 2 * (L * 0.61803398875 % 1), B = (a() - 0.5) * (te ? 0.42 : 0.18), R = (a() - 0.5) * 72, $ = Math.min(46, Math.sqrt(Math.max(0, t[S] ?? 0)) * 9), be = de + R - $, le = P + B;
        ce = Math.cos(le) * be, X = Math.sin(le) * be;
      }
    return {
      id: S,
      title: S,
      degree: t[S] ?? 0,
      x: ce,
      y: X,
      radius: 5 + Math.min(10, Math.sqrt(t[S] ?? 0) * 2.2)
    };
  });
}
function Wn(e, t, n, r, i, a, l, w = 0) {
  const q = {}, j = {}, _ = /* @__PURE__ */ new Map();
  for (const [v, P, B, R] of e) {
    if (!P || !R || P === R) continue;
    q[P] = v || P, q[R] = B || R;
    const $ = $t(P, R);
    _.has($) || (_.set($, { id: $, source: P, target: R }), j[P] = (j[P] ?? 0) + 1, j[R] = (j[R] ?? 0) + 1);
  }
  if (t && !q[t] && (q[t] = n, j[t] = j[t] ?? 0), l)
    for (const [v, P] of l) j[v] = P;
  const F = [..._.values()], U = /* @__PURE__ */ new Map();
  for (const v of F)
    U.has(v.source) || U.set(v.source, []), U.has(v.target) || U.set(v.target, []), U.get(v.source).push(v.target), U.get(v.target).push(v.source);
  let M = /* @__PURE__ */ new Set();
  const V = /* @__PURE__ */ new Map();
  if (r === "local") {
    M.add(t), V.set(t, 0);
    let v = [t];
    for (let P = 0; P < i; P += 1) {
      const B = [];
      for (const R of v)
        for (const $ of U.get(R) ?? [])
          M.has($) || (M.add($), V.set($, P + 1), B.push($));
      v = B;
    }
  } else
    for (const v of Object.keys(q)) M.add(v);
  const de = a.trim().toLowerCase();
  if (de) {
    const v = /* @__PURE__ */ new Set();
    for (const P of M)
      if ((q[P] ?? "").toLowerCase().includes(de)) {
        v.add(P);
        for (const B of U.get(P) ?? []) v.add(B);
      }
    M = v;
  }
  const S = M.size;
  let L = [...M];
  if (L.length > qe) {
    const v = (P, B) => P === t ? -1 : B === t ? 1 : (j[B] ?? 0) - (j[P] ?? 0) || (q[P] ?? "").localeCompare(q[B] ?? "");
    if (r === "local" && i === 2) {
      const P = L.filter((K) => V.get(K) === 2).sort(v).slice(0, Nt), B = new Set(P), R = /* @__PURE__ */ new Set();
      for (const K of P) {
        const ge = (U.get(K) ?? []).filter((He) => V.get(He) === 1 && M.has(He)).sort(v)[0];
        ge && R.add(ge);
      }
      const $ = [...R].sort(v), be = qe - P.length - $.length, le = L.filter((K) => !B.has(K) && !R.has(K)).sort(v).slice(0, Math.max(0, be));
      L = [...$, ...le, ...P];
    } else
      L = L.sort(v).slice(0, qe);
  }
  const ce = new Set(L);
  let X = F.filter((v) => ce.has(v.source) && ce.has(v.target));
  const ee = X.length;
  if (X.length > pe) {
    const v = /* @__PURE__ */ new Set();
    if (r === "local" && i === 2)
      for (const B of L) {
        if (V.get(B) !== 2) continue;
        const R = X.find(($) => $.source === B && V.get($.target) === 1 || $.target === B && V.get($.source) === 1);
        R && v.add(R.id);
      }
    const P = /* @__PURE__ */ new Map();
    X.forEach((B, R) => {
      P.set(B.id, (j[B.source] ?? 0) + (j[B.target] ?? 0) - R * 1e-4);
    }), X.sort((B, R) => Number(v.has(R.id)) - Number(v.has(B.id)) || (P.get(R.id) ?? 0) - (P.get(B.id) ?? 0)), X = X.slice(0, pe);
  }
  const te = Vn(L, j, X, t);
  for (const v of te) v.title = q[v.id] ?? v.id;
  return {
    nodes: te,
    edges: X,
    centerId: t,
    totalNodes: Math.max(S, w),
    totalEdges: ee,
    truncated: S > te.length || ee > X.length,
    mode: r,
    depth: i,
    query: a
  };
}
O.ready(async () => {
  const e = O.state(null), t = O.state(!1), n = O.state(""), r = O.state("local"), i = O.state(1), a = O.state(""), l = O.state(null), w = O.state(null), q = O.state(1), j = O.state(0), _ = { offsetX: 180, offsetY: 80, scale: 1 }, F = { width: Dn, height: Un };
  let U = !1, M = null, V = null;
  async function de() {
    try {
      const s = await O.App.getHostInfo(), c = s?.viewport;
      typeof c?.width == "number" && c.width > 0 && (F.width = c.width), typeof c?.height == "number" && c.height > 0 && (F.height = c.height), U = s?.features?.canvasZoom === !0;
    } catch {
    }
  }
  function S(s, c = "") {
    return `[:find (sample ${s} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?tp :block/name ?tn]
      ${c}
      [(tuple ?sp ?tp) ?edge]]`;
  }
  function L(s) {
    let c = "";
    for (const u of s)
      u === "\\" || u === '"' ? c += `\\${u}` : u === `
` ? c += "\\n" : u === "\r" ? c += "\\r" : u === "	" ? c += "\\t" : c += u;
    return `"${c}"`;
  }
  function ce(s) {
    let c = [""];
    for (const u of s) {
      const f = u.toLowerCase(), d = u.toUpperCase();
      u.codePointAt(0) > 127 && f !== d && c.length * 2 <= 16 ? c = [
        ...c.map((h) => h + f),
        ...c.map((h) => h + d)
      ] : c = c.map((h) => h + f);
    }
    return [...new Set(c)];
  }
  function X(s) {
    const c = s.trim().toLowerCase();
    return c ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${ce(c).flatMap((d) => {
      const g = L(d);
      return [
        `[(clojure.string/includes? ?slow ${g})]`,
        `[(clojure.string/includes? ?tlow ${g})]`
      ];
    }).join(`
        `)})` : "";
  }
  const ee = 160, te = 4;
  function v(s, c) {
    return s < c ? `${s}->${c}` : `${c}->${s}`;
  }
  function P(s, c) {
    return s[0] - c[0] || s[1] - c[1];
  }
  function B(s) {
    return typeof s == "string" ? s : s && typeof s == "object" && typeof s.uuid == "string" ? s.uuid : "";
  }
  function R(s, c) {
    if (typeof s == "number" && Number.isFinite(s)) {
      c.push(s);
      return;
    }
    if (Array.isArray(s))
      for (const u of s) R(u, c);
  }
  async function $(s) {
    if (!Hn.test(s)) return null;
    const c = await O.DB.datascriptQuery(`[:find ?page
      :where
      [?page :block/uuid #uuid "${s}"]]`), u = [];
    return R(c, u), u[0] ?? null;
  }
  function be(s, c, u = ee) {
    const f = s === "outgoing" ? "?sp" : "?tp", d = s === "outgoing" ? `[?b :block/page ?sp]
        [?b :block/refs ?tp]` : `[?b :block/refs ?tp]
        [?b :block/page ?sp]`, g = c ? `[(tuple ${c[0]} ${c[1]}) ?floor]
        [(> ?edge ?floor)]` : "";
    return `[:find (min ${u} ?edge)
      :with ?b
      :in $ [${f} ...]
      :where
      ${d}
      [?tp :block/name ?tn]
      [(tuple ?sp ?tp) ?edge]
      ${g}]`;
  }
  function le(s, c) {
    if (Array.isArray(s)) {
      if (s.length === 2 && typeof s[0] == "number" && typeof s[1] == "number") {
        c.push([s[0], s[1]]);
        return;
      }
      for (const u of s) le(u, c);
    }
  }
  function K(s) {
    const c = [];
    le(s, c);
    const u = /* @__PURE__ */ new Set(), f = [];
    for (const [d, g] of c) {
      if (d === g) continue;
      const h = v(d, g);
      u.has(h) || (u.add(h), f.push([d, g]));
    }
    return f;
  }
  async function ge(s) {
    return K(await O.DB.datascriptQuery(s));
  }
  function He(s, c) {
    const u = /* @__PURE__ */ new Set(), f = [], d = Math.max(s.length, c.length);
    for (let g = 0; g < d; g += 1)
      for (const h of [s[g], c[g]]) {
        if (!h) continue;
        const k = v(h[0], h[1]);
        u.has(k) || (u.add(k), f.push(h));
      }
    return f;
  }
  async function ht(s, c, u, f = ee) {
    const d = [...new Set(s.filter((D) => Number.isFinite(D)))];
    if (!d.length) return { pairs: [], rawCount: 0 };
    const g = be(c, u, f), h = [];
    if (le(await O.DB.datascriptQuery(g, d), h), !h.length) return { pairs: [], rawCount: 0 };
    const k = [...h].sort(P);
    return {
      pairs: K(h),
      rawCount: h.length,
      after: k[k.length - 1]
    };
  }
  async function xe(s, c, u = [], f = pe, d = ee) {
    const g = [...new Set(s.filter((z) => Number.isFinite(z)))];
    if (!g.length) return [];
    const h = new Set(g), k = new Set((u.length ? u : g).filter((z) => Number.isFinite(z))), D = Math.max(f, Math.min(960, f * te));
    let H = [], x = [], T, G, re = !1, oe = c === "both", Y = [];
    const ne = ([z, ie]) => {
      const we = k.has(z), b = k.has(ie);
      return c === "both" ? h.has(z) && h.has(ie) : c === "outside" ? we !== b : !0;
    };
    let Q = 0;
    for (; (!re || !oe) && Y.length < D && Q < f; ) {
      if (!re) {
        const z = await ht(g, "outgoing", T, d);
        H = Ne(H, z.pairs), T = z.after, re = z.rawCount < d;
      }
      if (!oe) {
        const z = await ht(g, "incoming", G, d);
        x = Ne(x, z.pairs), G = z.after, oe = z.rawCount < d;
      }
      Y = He(H, x), Q = Y.reduce((z, ie) => z + (ne(ie) ? 1 : 0), 0);
    }
    return Y.filter(ne).slice(0, f);
  }
  function Ne(...s) {
    const c = /* @__PURE__ */ new Set(), u = [];
    for (const f of s)
      for (const d of f) {
        const g = v(d[0], d[1]);
        c.has(g) || (c.add(g), u.push(d));
      }
    return u;
  }
  const zt = `[:find ?title ?uuid ?page
    :in $ [?page ...]
    :where
    [?page :block/title ?title]
    [?page :block/uuid ?uuid]]`;
  function yt(s, c) {
    if (Array.isArray(s)) {
      if (s.length >= 3 && typeof s[0] == "string" && typeof s[2] == "number" && B(s[1])) {
        c.push([s[0], s[1], s[2]]);
        return;
      }
      for (const u of s) yt(u, c);
    }
  }
  async function Lt(s, c) {
    const u = /* @__PURE__ */ new Map(), f = [...new Set(s.filter((g) => Number.isFinite(g)))], d = [];
    for (const g of f) {
      const h = c?.get(g);
      h ? u.set(g, h) : d.push(g);
    }
    for (let g = 0; g < d.length; g += Ct) {
      const h = d.slice(g, g + Ct), k = [];
      yt(await O.DB.datascriptQuery(zt, h), k);
      for (const [D, H, x] of k) {
        const T = B(H), G = { title: D || T || String(x), uuid: T };
        u.set(x, G), c?.set(x, G);
      }
    }
    return u;
  }
  async function Ce(s, c = [], u) {
    const f = new Set(c);
    for (const [h, k] of s)
      f.add(h), f.add(k);
    const d = await Lt([...f], u), g = /* @__PURE__ */ new Map();
    for (const [h, k] of d)
      k.uuid && g.set(k.uuid, h);
    return {
      rows: s.map(([h, k]) => {
        const D = d.get(h), H = d.get(k);
        return [
          D?.title || String(h),
          D?.uuid || "",
          H?.title || String(k),
          H?.uuid || ""
        ];
      }),
      pages: d,
      entitiesByUuid: g
    };
  }
  async function pt(s, c = [], u) {
    return (await Ce(s, c, u)).rows;
  }
  function Ze(...s) {
    const c = /* @__PURE__ */ new Set(), u = [];
    for (const f of s)
      for (const d of f) {
        const g = $t(d[1], d[3]);
        c.has(g) || (c.add(g), u.push(d));
      }
    return u;
  }
  function Vt(s, c) {
    const u = /* @__PURE__ */ new Map();
    for (const f of s)
      f[1] === c && f[3] !== c ? u.set(f[3], f[2] || f[3]) : f[3] === c && f[1] !== c && u.set(f[1], f[0] || f[1]);
    return [...u.entries()].map(([f, d]) => ({ id: f, title: d })).sort((f, d) => f.title.localeCompare(d.title) || f.id.localeCompare(d.id));
  }
  function Wt(s, c = []) {
    const u = new Set(c);
    for (const [f, d] of s)
      u.add(f), u.add(d);
    return [...u];
  }
  let he = null;
  async function Ft(s, c, u) {
    if (he?.centerId === s && he.centerEntity === c) {
      for (const [h, k] of he.pages) u.set(h, k);
      return he;
    }
    const f = await xe([c], "either", [], Bn), d = await Ce(f, [c], u), g = {
      centerId: s,
      centerEntity: c,
      rows: d.rows,
      pages: d.pages,
      direct: Vt(d.rows, s),
      entityIds: Wt(f, [c])
    };
    return he = g, g;
  }
  async function Gt(s, c, u) {
    const f = /* @__PURE__ */ new Map(), d = await Ft(s, u, f), g = d.rows;
    if (!g.length) return g;
    const h = d.entityIds, k = new Set(h), D = h.filter((m) => m !== u);
    if (c === 1) {
      const m = await xe(D.slice(0, qe), "both"), E = await pt(m, [], f);
      return Ze(g, E);
    }
    const H = await xe(D, "either", [], Mn), x = H.filter(([m, E]) => k.has(m) && k.has(E)).slice(0, pe), T = H.filter(([m, E]) => k.has(m) !== k.has(E)).slice(0, pe), G = await Ce(x, [], f), re = await Ce(T, [], f), oe = Ze(g, G.rows, re.rows), Y = /* @__PURE__ */ new Map(), ne = /* @__PURE__ */ new Map();
    for (const m of oe)
      Y.set(m[1], (Y.get(m[1]) ?? 0) + 1), Y.set(m[3], (Y.get(m[3]) ?? 0) + 1), ne.set(m[1], m[0] || m[1]), ne.set(m[3], m[2] || m[3]);
    const Q = /* @__PURE__ */ new Set([s, ...d.direct.map((m) => m.id)]), z = [...Y.keys()].filter((m) => !Q.has(m)).sort((m, E) => (Y.get(E) ?? 0) - (Y.get(m) ?? 0) || (ne.get(m) ?? m).localeCompare(ne.get(E) ?? E) || m.localeCompare(E)).slice(0, Nt), ie = /* @__PURE__ */ new Map();
    for (const m of [d.pages, G.pages, re.pages])
      for (const [E, se] of m)
        se.uuid && ie.set(se.uuid, E);
    const we = z.map((m) => ie.get(m)).filter((m) => typeof m == "number"), b = we.length ? await pt(await xe(we, "both", [], Tn), [], f) : [];
    return Ze(oe, b);
  }
  function Xt(s, c) {
    const u = new Set(c), f = [], d = [];
    for (const g of s) {
      const h = u.has(g[0]), k = u.has(g[1]);
      h && k ? f.push(g) : (h || k) && d.push(g);
    }
    return Ne(f, d).slice(0, pe);
  }
  async function Yt(s, c) {
    const u = await ge(S(Rn, X(c))), f = /* @__PURE__ */ new Map();
    for (const [x, T] of u)
      f.set(x, (f.get(x) ?? 0) + 1), f.set(T, (f.get(T) ?? 0) + 1);
    const d = [...f.entries()].sort((x, T) => T[1] - x[1] || x[0] - T[0]).slice(0, qe).map(([x]) => x);
    s !== null && !d.includes(s) && (d.length >= qe ? d[d.length - 1] = s : d.push(s));
    const g = Xt(u, d), h = c.trim() ? await xe(d, "both") : [], k = Ne(h, g).slice(0, pe), D = await Ce(k, d), H = /* @__PURE__ */ new Map();
    for (const [x, T] of f) {
      const G = D.pages.get(x)?.uuid;
      G && H.set(G, T);
    }
    return { rows: D.rows, degrees: H, scannedNodes: f.size };
  }
  async function me() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let s = await O.Editor.getCurrentPage();
        const c = s?.page?.id;
        c != null && (s = await O.Editor.getPage(c));
        const u = ke(s?.uuid) || ke(s?.name) || ke(s?.title), f = ke(s?.title) || ke(s?.originalName) || ke(s?.name) || "Current page", d = await $(u), g = r.value === "global" ? await Yt(d, a.value) : null, h = g ? g.rows : d === null ? [] : await Gt(u, i.value, d), k = u || h[0]?.[1] || "";
        e.value = Wn(h, k, f, r.value, i.value, a.value, g?.degrees, g?.scannedNodes ?? 0), w.value = k || null, await de(), bt(!1);
      } catch (s) {
        n.value = s instanceof Error ? s.message : String(s);
      } finally {
        t.value = !1;
      }
    }
  }
  function bt(s = !0) {
    const c = e.value;
    if (!c || c.nodes.length === 0) return;
    let u = 1 / 0, f = -1 / 0, d = 1 / 0, g = -1 / 0;
    for (const H of c.nodes)
      u = Math.min(u, H.x), f = Math.max(f, H.x), d = Math.min(d, H.y), g = Math.max(g, H.y);
    const h = Math.max(120, f - u + 260), k = Math.max(120, g - d + 200), D = Math.max(0.25, Math.min(1.8, Math.min(F.width / h, F.height / k)));
    _.scale = D, _.offsetX = 70 + (F.width - h * D) / 2 - u * D, _.offsetY = 70 + (F.height - k * D) / 2 - d * D, q.value = _.scale >= 1.15 ? 2 : _.scale >= 0.7 ? 1 : 0, s && (j.value += 1);
  }
  function Zt(s, c) {
    const u = e.value;
    if (!u) return null;
    let f = null, d = 1 / 0;
    for (const g of u.nodes) {
      const h = Math.hypot(g.x - s, g.y - c), k = Math.max(12, g.radius + 5);
      h <= k && h < d && (f = g, d = h);
    }
    return f;
  }
  function Kt(s) {
    const c = s;
    if (!c || typeof c.x != "number" || typeof c.y != "number") return;
    const u = Zt(c.x, c.y);
    if (c.type === "down") {
      M = { x: c.x, y: c.y, id: u?.id ?? null };
      return;
    }
    if (c.type === "move") {
      const f = u?.id ?? null;
      l.value !== f && (l.value = f);
      return;
    }
    if (c.type === "up" && M) {
      const f = Math.hypot(c.x - M.x, c.y - M.y), d = u?.id ?? null, g = M.id;
      if (M = null, f < 7 && d && d === g) {
        w.value = d;
        const h = Date.now();
        V?.id === d && h - V.at < 450 ? (V = null, O.UI.setPopupVisible("main", !1).then(
          () => O.App.navigate({ kind: "page", uuid: d })
        )) : V = { id: d, at: h };
      }
    }
  }
  function Qt(s) {
    const c = s;
    if (!c || typeof c.deltaY != "number") return;
    const u = _.scale, f = Math.abs(c.deltaY), d = f >= 20 ? f / 100 : f, g = Math.min(2, d) * Math.sign(c.deltaY), h = Math.min(3.2, Math.max(0.25, u * Math.exp(g * 0.18)));
    if (Math.abs(h - u) < 1e-4) return;
    const k = typeof c.x == "number" ? c.x : 0, D = typeof c.y == "number" ? c.y : 0, H = _.offsetX + k * u, x = _.offsetY + D * u;
    _.scale = h, _.offsetX = H - k * h, _.offsetY = x - D * h;
    const T = h >= 1.15 ? 2 : h >= 0.7 ? 1 : 0;
    q.value !== T ? q.value = T : j.value += 1;
  }
  await O.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    j.value;
    const s = e.value, c = [], u = /* @__PURE__ */ new Map();
    if (s) {
      for (const b of s.edges)
        u.has(b.source) || u.set(b.source, /* @__PURE__ */ new Set()), u.has(b.target) || u.set(b.target, /* @__PURE__ */ new Set()), u.get(b.source).add(b.target), u.get(b.target).add(b.source);
      const x = new Map(s.nodes.map((b) => [b.id, b])), T = [], G = [];
      let re = 0;
      const oe = (b, m, E, se) => {
        b.length && (c.push(p.path({
          key: `${se}-batch-${re}`,
          x: 0,
          y: 0,
          commands: [...b],
          stroke: m,
          strokeWidth: E
        })), b.length = 0, re += 1);
      }, Y = () => oe(T, Nn, 1, "edge"), ne = () => oe(G, Ve, 2, "active-edge"), Q = l.value, z = Q ? u.get(Q) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), ie = new Set([...s.nodes].sort((b, m) => m.degree - b.degree || b.title.localeCompare(m.title)).slice(0, q.value >= 2 ? 18 : 10).map((b) => b.id));
      for (const b of s.edges) {
        const m = x.get(b.source), E = x.get(b.target);
        if (!m || !E) continue;
        Q !== null && (b.source === Q || b.target === Q) ? (G.push(
          { type: "move", x: m.x, y: m.y },
          { type: "line", x: E.x, y: E.y }
        ), G.length >= 240 && ne()) : (T.push(
          { type: "move", x: m.x, y: m.y },
          { type: "line", x: E.x, y: E.y }
        ), T.length >= 240 && Y());
      }
      Y(), ne();
      const we = z.size <= On;
      for (const b of s.nodes) {
        const m = b.id === s.centerId, E = b.id === Q || b.id === w.value, se = Q !== null && z.has(b.id), mt = Q !== null && !E && !se, Qe = ie.has(b.id), Jt = m || E || se && we || Qe, Je = m ? Et : E ? Ve : se ? jt : Qe ? Ot : $n, en = mt ? "#64748b" : We, $e = Math.max(3, Math.round(b.radius * 2));
        if (m || E || Qe) {
          const ve = $e + (E ? 12 : 8);
          c.push(p.positioned({
            key: `halo-${b.id}`,
            x: b.x - ve / 2,
            y: b.y - ve / 2,
            child: p.circle({ diameter: ve, fill: `${Je}22`, stroke: `${Je}44`, strokeWidth: 1 })
          }));
        }
        if (c.push(p.positioned({
          key: `node-${b.id}`,
          x: b.x - $e / 2,
          y: b.y - $e / 2,
          child: p.circle({
            diameter: $e,
            fill: mt ? "#475569" : Je,
            stroke: E ? "#f8fafc" : "#020617",
            strokeWidth: E ? 2 : 1
          })
        })), Jt) {
          const ve = Tt(b.title, 24), wt = Math.max(34, Array.from(ve).length * 7 + 14), vt = s.nodes.find((nn) => nn.id === s.centerId), tn = vt ? b.x > vt.x : !1;
          c.push(p.positioned({
            key: `label-${b.id}`,
            x: m ? b.x - wt / 2 : tn ? b.x - b.radius - 10 - wt : b.x + b.radius + 10,
            y: m ? b.y + b.radius + 10 : b.y - 11,
            child: p.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: E ? "#0f172af2" : "#020617cc",
              borderColor: E ? `${Ve}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [p.text({ content: ve, size: m ? 13 : 11, weight: m || E ? 700 : 500, color: en, lineHeight: 15 })])
          }));
        }
      }
    }
    const f = s?.nodes.find((x) => x.id === w.value) ?? null, d = f ? u.get(f.id)?.size ?? 0 : 0, g = n.value || (s ? `${s.nodes.length} shown · ${s.edges.length} links · ${s.totalNodes} connected pages scanned${s.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), h = p.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Fe,
      borderColor: rt,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.row({ gap: 8, cross: "center" }, [
        p.column({ gap: 2, shrink: 1 }, [
          p.text({ content: "Graph View", size: 17, weight: 700, color: We, lineHeight: 21 }),
          p.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: Ee, lineHeight: 14 })
        ]),
        p.button({
          label: r.value === "local" ? "Local" : "Global",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", me();
          }
        })
      ]),
      p.row({ gap: 6, cross: "center" }, [
        p.input({
          value: a.value,
          placeholder: "Filter visible titles…",
          onChange: (x) => {
            a.value = String(x?.value ?? "");
          },
          onSubmit: () => void me()
        }),
        p.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void me() })
      ]),
      p.text({ content: g, size: 11, color: n.value ? "#fca5a5" : Ee, lineHeight: 15 })
    ]), k = p.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Fe,
      borderColor: rt,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      ...r.value === "local" ? [p.button({
        label: `Depth ${i.value}`,
        variant: "outline",
        onPress: () => {
          i.value = i.value === 1 ? 2 : 1, me();
        }
      })] : [],
      p.button({ label: "Fit", variant: "outline", onPress: () => void de().then(() => bt()) }),
      p.button({ label: "Close", variant: "ghost", onPress: () => void O.UI.setPopupVisible("main", !1) })
    ]), D = (x, T) => p.row({ gap: 7, cross: "center" }, [
      p.circle({ diameter: 8, fill: x }),
      p.text({ content: T, size: 11, color: Ee, lineHeight: 14 })
    ]), H = f ? p.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: Fe,
      borderColor: `${Ve}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      p.column({ gap: 3 }, [
        p.text({ content: Tt(f.title, 38), size: 15, weight: 700, color: We, lineHeight: 19 }),
        p.text({ content: `${f.degree} references · ${d} visible neighbors`, size: 11, color: Ee, lineHeight: 14 })
      ]),
      p.row({ gap: 6, flexWrap: !0 }, [
        p.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void O.UI.setPopupVisible("main", !1).then(
            () => O.App.navigate({ kind: "page", uuid: f.id })
          )
        }),
        p.button({ label: "Clear", variant: "outline", onPress: () => {
          w.value = null;
        } })
      ]),
      p.text({ content: "Click another entity to inspect it. Double-click opens it directly.", size: 10, color: "#64748b", lineHeight: 13 })
    ]) : p.column({
      gap: 7,
      padding: 11,
      background: "#02061799",
      borderColor: "#33415544",
      borderWidth: 1,
      cornerRadius: 12
    }, [
      D(Et, "Current page"),
      D(Ot, "Highly connected hub"),
      D(jt, "Neighbor of focus"),
      p.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !s || s.nodes.length === 0 ? p.overlay([
      p.column({ background: Mt, heightViewport: 1 }, []),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [k]) }),
      p.align({ alignment: "center", child: p.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Fe, borderColor: rt, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        p.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: We, align: "center" }),
        p.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : Ee, align: "center", lineHeight: 16 })
      ]) })
    ]) : p.overlay([
      p.canvas({
        children: c,
        background: Mt,
        offsetX: _.offsetX,
        offsetY: _.offsetY,
        scale: _.scale,
        panEnabled: !0,
        ...U ? { zoomEnabled: !0 } : { onWheel: Qt },
        onPointer: Kt,
        onViewport: (x) => {
          const T = x;
          if (!T || typeof T.offsetX != "number") return;
          _.offsetX = T.offsetX, _.offsetY = T.offsetY ?? _.offsetY, _.scale = T.scale ?? _.scale;
          const G = _.scale >= 1.15 ? 2 : _.scale >= 0.7 ? 1 : 0;
          q.value !== G && (q.value = G);
        }
      }),
      p.align({ alignment: "top-leading", child: p.column({ padding: 16 }, [h]) }),
      p.align({ alignment: "top-trailing", child: p.column({ padding: 16 }, [k]) }),
      p.align({ alignment: "bottom-leading", child: p.column({ padding: 16 }, [H]) })
    ]);
  });
  async function Ke() {
    await O.UI.setPopupVisible("main", !0), await me();
  }
  await O.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    Ke
  ), await O.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    Ke
  ), await O.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    Ke
  ), O.DB.onChanged(() => {
    he = null;
  }), O.App.onGraphChanged(() => {
    he = null, e.value && me();
  });
});
export {
  Fn as run
};
