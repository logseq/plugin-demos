const Ke = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class E extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const At = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new E(e);
}
function j(e) {
  let t = 0;
  for (const r of e) {
    const n = r.codePointAt(0);
    n >= 55296 && n <= 57343 && o("Invalid_request"), t += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return t;
}
function d(e) {
  let t = 0, r = 0;
  const n = /* @__PURE__ */ new Set();
  function s(a) {
    const f = j(a);
    return r += f, (f > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function i(a, f) {
    if ((++t > 4096 || f > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return s(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const m = Array.isArray(a), k = Object.getPrototypeOf(a);
    (m ? k !== Array.prototype : k !== Object.prototype && k !== null) && o("Invalid_request"), n.add(a);
    try {
      const _ = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(_).some((N) => typeof N != "string") && o("Invalid_request"), m)
        return a.length > 4096 && o("Resource_limit"), Object.keys(_).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (N, z) => {
          const oe = _[String(z)];
          return (!oe || !("value" in oe)) && o("Invalid_request"), i(oe.value, f + 1);
        });
      const U = /* @__PURE__ */ Object.create(null);
      for (const N of Object.keys(_)) {
        const z = _[N];
        "value" in z || o("Invalid_request"), z.value !== void 0 && (U[s(N)] = i(z.value, f + 1));
      }
      return U;
    } finally {
      n.delete(a);
    }
  }
  return i(e, 0);
}
function u(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return d(e), e.length || o("Invalid_request"), e;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Ye(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function xt(e) {
  typeof e != "string" && o("Invalid_request"), d(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function S(e) {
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
function Ie(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function le(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [s, i] of n)
    se(s), i === null ? t || o("Invalid_request") : typeof i != "string" && typeof i != "number" && typeof i != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function Pt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function jt(e) {
  const t = d(e);
  let r = 0, n = 0;
  const s = (i) => {
    ++r > 32 && o("Resource_limit"), (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
    for (const f of Object.keys(i))
      (f === "uuid" || f === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(f) || o("Invalid_request");
    typeof i.content != "string" && o("Invalid_request");
    const a = le(
      "properties" in i ? i.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in i && !Array.isArray(i.children) && o("Invalid_request"), {
      content: M(i.content),
      properties: a,
      children: Array.isArray(i.children) ? i.children.map(s) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(s);
}
function Ge(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), le("properties" in t ? t.properties : {});
}
function se(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), j(e) > 64 && o("Resource_limit"), e;
}
function M(e) {
  return typeof e != "string" && o("Invalid_request"), d(e);
}
function St(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [s, i] of Object.entries(n))
    t.includes(s) || o("Invalid_request"), r && typeof i != "boolean" && o("Invalid_request"), (!r || i !== !1) && o("Unsupported");
}
function Ct(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Ke.length || t.some((r) => !Ke.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), S({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let J = null, re = null, Oe = !1, ee = !1;
const te = /* @__PURE__ */ new Set(), Te = [], ue = [];
let Be = 0;
function We(e) {
  return te.add(e), Promise.prototype.then.call(
    e,
    () => te.delete(e),
    () => te.delete(e)
  ), e;
}
class Ot extends Promise {
  then(t, r) {
    return We(super.then(t, r));
  }
}
function c(e) {
  if (!J) return Promise.reject(new E("Invalid_request"));
  const t = e(J).catch((r) => {
    throw typeof r == "string" && At.has(r) ? new E(r) : r;
  });
  return We(t);
}
function Tt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new E("Unsupported")) : Oe ? e === void 0 ? Promise.resolve() : Promise.reject(new E("Unsupported")) : new Ot(
    (t, r) => Te.push({ callback: e, resolve: t, reject: r })
  );
}
const Bt = 32, Et = 8192, Rt = 2048;
let Q = 0;
function Ut(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof E) return `<${t.code}>`;
    throw t;
  }
}
function zt(e, t) {
  let r = 0, n = "";
  for (const s of e) {
    const i = s.codePointAt(0);
    if (i >= 55296 && i <= 57343) continue;
    const a = i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
    if (r + a > t) break;
    n += s, r += a;
  }
  return n;
}
function K(e, t) {
  if (ue.length >= Bt) {
    Q++;
    return;
  }
  const r = zt(
    t.map(Ut).join(" "),
    Rt
  ), n = j(r);
  if (Be + n > Et) {
    Q++;
    return;
  }
  Be += n, ue.push({ level: e, text: r });
}
function Ze(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Mt(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const He = /* @__PURE__ */ new Map(), ve = /* @__PURE__ */ new Map(), be = /* @__PURE__ */ new Map();
function Dt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Wt(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => ye(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function Ht(e, t, r) {
  const n = Dt(e);
  r.set(n, t);
  let s = ve.get(n);
  return s || (s = Wt((i) => {
    const a = He.get(n);
    if (a) return a(i);
  }), ve.set(n, s)), s;
}
function dt(e) {
  He.delete(e);
  const t = ve.get(e);
  return t ? (ve.delete(e), t) : null;
}
function yt(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => K("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Nt(e, t) {
  const r = be.get(e), n = [];
  for (const s of t.keys())
    if (!r || !r.has(s)) {
      const i = dt(s);
      i && n.push(i);
    }
  yt(n);
}
function $t(e, t) {
  const r = [];
  for (const n of [...be.get(e) ?? []])
    if (!t.has(n)) {
      const s = dt(n);
      s && r.push(s);
    }
  for (const [n, s] of t) He.set(n, s);
  t.size === 0 ? be.delete(e) : be.set(e, new Set(t.keys())), yt(r);
}
async function me(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && fe.has(e))
    return await me(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await Ht(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return j(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const s = [];
    for (let i = 0; i < e.length; i++)
      s.push(await me(e[i], t + 1, [...r, String(i)], n));
    return s;
  }
  if (typeof e == "object") {
    const s = Object.getPrototypeOf(e);
    s !== Object.prototype && s !== null && o("Invalid_request");
    const i = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      j(a) > 128 && o("Resource_limit");
      const f = e[a];
      f !== void 0 && (i[a] = await me(f, t + 1, [...r, a], n));
    }
    return i;
  }
  o("Invalid_request");
}
const Ne = /* @__PURE__ */ new Map();
let Ee = !1, Re = !1, Ue = !1;
function gt() {
  if (Ne.size !== 0) {
    if (!J) {
      Ue = !0;
      return;
    }
    Re = !0, !Ee && (Ee = !0, We(Promise.resolve().then(Ft)));
  }
}
async function $e(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await me(await t(), 0, [e], r);
    await c((s) => s.setUiTree(e, n)), $t(e, r);
  } catch (n) {
    throw Nt(e, r), n;
  }
}
async function Ft() {
  for (; Re; ) {
    Re = !1;
    for (const [e, t] of Ne)
      try {
        await $e(e, t);
      } catch (r) {
        K("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Ee = !1;
}
const fe = /* @__PURE__ */ new WeakSet();
function Vt(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, gt());
    }
  };
  return fe.add(r), r;
}
function _e(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), j(e) > 64 && o("Resource_limit"), e;
}
function b(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const l = S({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (b(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), y("text", e));
  },
  button(e) {
    return b(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), y("button", e);
  },
  input(e) {
    return b(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return b(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return b(e, ["label", "url"]), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (b(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !fe.has(e.flexWrap) && o("Invalid_request"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    b(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && fe.has(r)) && o("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return b(e, ["diameter", "fill", "stroke", "strokeWidth"]), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return b(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (b(e, ["alignment", "children"]), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return b(e, ["alignment", "child"]), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return b(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), y("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && fe.has(t)) && o("Invalid_request"), y("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return y("divider", {});
  },
  spacer(e) {
    return y("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return y("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? y("canvas", { children: e }) : (b(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return b(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
  },
  path(e) {
    return b(
      e,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"]
    ), Object.freeze({ type: "path", ...e });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(e) {
    return b(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), y("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return b(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), y("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return b(e, ["tex", "display", "color", "fontSize"]), y("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? y("rich-text", { runs: e }) : (b(e, ["runs"]), y("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return b(e, ["key", "group", "child"]), y("drop-target", e);
  },
  dragSource(e) {
    b(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return y("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return b(e, ["uuid", "editable"]), y("block", e);
  }
});
function he(e, t, r) {
  if (!ee) return Promise.reject(new E("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = d(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const s = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (s.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (s.text = n.text), n.flip === !0 && (s.flip = !0), typeof n.binding == "string" && (s.binding = n.binding), c(
    (i) => i.registerChrome(
      d(s),
      (a, f) => ye(a, async () => (await r(f), []))
    )
  );
}
function Qe(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t.kind, n = Object.keys(t);
  if (r === "page") {
    const s = t.title, i = t.uuid;
    if (typeof s == "string" && s.length > 0 && n.length === 2)
      return { kind: r, title: s };
    if (typeof i == "string" && n.length === 2) return { kind: r, uuid: i };
    o("Invalid_request");
  }
  if (r === "block") {
    const s = t.uuid;
    if (typeof s == "string" && n.length === 2) return { kind: r, uuid: s };
    o("Invalid_request");
  }
  if (r === "journal") {
    const s = t.date;
    if (typeof s == "string" && n.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(s))
      return { kind: r, date: s };
    o("Invalid_request");
  }
  o("Invalid_request");
}
const ae = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Je = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function D(e, t) {
  return typeof t != "function" && o("Invalid_request"), ae[e].push(t), Je[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, s) => ye(n, async () => {
        const i = d(s);
        for (const a of ae[e]) await a(i);
        return [];
      })
    )
  ).then(
    () => {
      Je[e] = !0;
    },
    (r) => {
      const n = ae[e].indexOf(t);
      throw n >= 0 && ae[e].splice(n, 1), r;
    }
  );
}
const Lt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Xt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function et(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const f of Object.keys(r))
    ["url", "method", "headers", "body"].includes(f) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), j(r.url) > 2048 && o("Resource_limit");
  const s = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Lt.includes(s) || o("Invalid_request");
  const i = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const f = Object.entries(r.headers);
    f.length > 32 && o("Resource_limit");
    const m = /* @__PURE__ */ new Set();
    for (const [k, _] of f) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(k) || j(k) > 64 || typeof _ != "string" || /[\u0000-\u001f\u007f]/.test(_)) && o("Invalid_request"), j(_) > 2048 && o("Resource_limit");
      const U = k.toLowerCase();
      (Xt.has(U) || m.has(U)) && o("Invalid_request"), m.add(U), i[k] = _;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), j(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: s, headers: i };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function Kt(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), S({
    status: r.status,
    headers: ft(r.headers),
    body: r.body
  });
}
const de = /* @__PURE__ */ new Map();
let ie = null;
function Yt(e) {
  if (e === void 0) return {};
  (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request");
  const t = e, r = {};
  for (const n of Object.keys(t)) {
    ["onResponse", "onChunk", "onDone", "onError"].includes(n) || o("Invalid_request");
    const s = t[n];
    typeof s != "function" && o("Invalid_request"), n === "onResponse" ? r.onResponse = s : n === "onChunk" ? r.onChunk = s : n === "onDone" ? r.onDone = s : r.onError = s;
  }
  return r;
}
async function Gt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = de.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: ft(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (de.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (de.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Zt() {
  if (!ie) {
    const e = D(
      "network",
      (t) => Gt(t)
    );
    ie = e, e.catch(() => {
      ie === e && (ie = null);
    });
  }
  return ie;
}
function Qt(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((i) => !n.includes(i)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (j(r.key) > 64 || j(r.title) > 128) && o("Resource_limit");
  const s = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (s.width = r.width), typeof r.height == "number" && (s.height = r.height), typeof r.chrome == "string" && (s.chrome = r.chrome), s;
}
async function qe(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = Qt(e, t), s = n.key;
  await c((i) => i.registerSurface(n)), r !== void 0 && (await $e(s, r), Ne.set(s, r));
}
function v(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const pe = /* @__PURE__ */ new Set();
function tt(e) {
  typeof e != "function" && o("Invalid_request"), (!re?.grantedCapabilities.includes("graph_read") || !re.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ae.db.length || D("db", async (r) => {
    for (const n of [...pe])
      pe.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return pe.add(t), () => {
    pe.delete(t);
  };
}
const x = S({
  ready: Tt,
  get baseInfo() {
    return re || o("Invalid_request"), re;
  },
  Editor: S({
    getAllTags: () => v("getAllTags"),
    getAllProperties: () => v("getAllProperties"),
    getTagsByName: (e) => v("getTagsByName", e),
    getTag: (e) => v("getTag", u(e)),
    getTagObjects: (e) => v("getTagObjects", u(e)),
    getProperty: (e) => v("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return v("createTag", e, n);
      const s = d(r);
      Array.isArray(s) || o("Invalid_request"), s.length > 32 && o("Resource_limit");
      for (const i of s)
        (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request"), se(i.name);
      return v("createTagWithProperties", e, n, s);
    },
    upsertProperty(e, t = {}, r = {}) {
      return v("upsertProperty", e, t, r);
    },
    removeProperty: (e) => v("removeProperty", e),
    addBlockTag(e, t) {
      return v("addBlockTag", u(e), u(t));
    },
    removeBlockTag(e, t) {
      return v("removeBlockTag", u(e), u(t));
    },
    addTagProperty(e, t) {
      return v("addTagProperty", u(e), u(t));
    },
    removeTagProperty(e, t) {
      return v("removeTagProperty", u(e), u(t));
    },
    addTagExtends(e, t) {
      return v("addTagExtends", u(e), u(t));
    },
    removeTagExtends(e, t) {
      return v("removeTagExtends", u(e), u(t));
    },
    setPropertyNodeTags(e, t) {
      return v("setPropertyNodeTags", u(e), t);
    },
    addPropertyValueChoices(e, t) {
      return v("addPropertyValueChoices", u(e), t.map(u));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return D("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((r) => r.setBulletThreading(t));
    },
    insertBatchBlock(e, t, r = {}) {
      const n = u(e), s = jt(t), i = Pt(r);
      return c((a) => a.insertBatchBlock(n, s, i));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = u(e), s = M(t), i = Ge(r);
      return c(
        (a) => a.insertPageBlock(n, s, "prepend", i)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = u(e), s = M(t), i = Ge(r);
      return c(
        (a) => a.insertPageBlock(n, s, "append", i)
      );
    },
    patchBlockProperties(e, t) {
      const r = u(e), n = le(t, !0);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = u(e), n = le(t);
      return c((s) => s.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = u(e), s = M(t), i = d(r);
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      const { properties: a = {}, ...f } = i, m = le(a), k = Ie(f);
      return c(
        (_) => _.createBlockWithProperties(n, s, k, m)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = u(e), n = xt(t);
      return c((s) => s.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = u(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = u(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = u(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = u(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = u(e), s = u(t), i = d(r);
      return (!i || typeof i != "object" || Array.isArray(i) || Object.entries(i).some(
        ([a, f]) => !["before", "children"].includes(a) || typeof f != "boolean"
      ) || i.before && i.children) && o("Invalid_request"), c((a) => a.moveBlock(n, s, i));
    },
    createPage(e, t, r = {}) {
      const n = M(e), s = d(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const i = d(t);
        (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request"), Object.keys(i).length && o("Unsupported");
      }
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const [i, a] of Object.entries(s))
        i === "customUUID" ? (typeof a != "string" && o("Invalid_request"), Ie({ customUUID: a })) : i === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(i) ? o("Unsupported") : o("Invalid_request");
      return c((i) => i.createPage(n, s));
    },
    renamePage(e, t) {
      const r = u(e), n = M(t);
      return n.trim() || o("Invalid_request"), c((s) => s.renamePage(r, n));
    },
    deletePage(e) {
      const t = u(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = u(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = u(e);
      return c((r) => r.getSiblingBlock("next", t));
    },
    async checkEditing() {
      return (await c((e) => e.getEditingState()))?.blockUuid ?? !1;
    },
    async getEditingBlockContent() {
      return (await c((e) => e.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => c((e) => e.getCurrentBlock()),
    getCurrentPage: () => c((e) => e.getCurrentPage()),
    getBlock(e, t) {
      const r = Ye(t), n = u(e);
      return c(
        (s) => r ? s.getBlockTree(n) : s.getBlock(n)
      );
    },
    getPage(e, t) {
      Ye(t) && o("Unsupported");
      const r = u(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = u(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = u(e), s = M(t), i = Ie(r);
      return c((a) => a.insertBlock(n, s, i));
    },
    updateBlock(e, t, r = {}) {
      const n = u(e), s = M(t), i = d(r);
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const f of Object.keys(i))
        f === "schema" && o("Unsupported"), f !== "properties" && o("Invalid_request");
      const a = "properties" in i ? i.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [f, m] of Object.entries(a))
        se(f), m !== null && !["string", "number", "boolean"].includes(typeof m) && o("Unsupported");
      return c(
        (f) => f.updateBlock(
          n,
          s,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const s = u(e), i = se(t), a = d(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const f = d(n ?? {});
        for (const [m, k] of Object.entries(f))
          (!["reset", "entityId"].includes(m) || typeof k != "boolean") && o("Invalid_request");
        return v(
          "assignProperty",
          s,
          i,
          Array.isArray(a) ? a : [a],
          f.reset ?? !1,
          f.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), St(n, ["reset", "entityId"], !0), c((f) => f.upsertBlockProperty(s, i, a));
    },
    removeBlockProperty(e, t) {
      const r = u(e), n = se(t);
      return c((s) => s.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = u(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return he("block-context-menu", e, t);
    }
  }),
  DB: S({
    onChanged: tt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), tt(({ blocks: r, txData: n, txMeta: s }) => {
        const i = r.find((a) => a.uuid === e);
        if (i) return t(i, n, s);
      });
    },
    q: Ze,
    datascriptQuery: Ze,
    querySimple: Mt
  }),
  state: Vt,
  ui: l,
  useSettingsSchema(e) {
    if (!ee) return Promise.reject(new E("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: S({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((n) => n.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const r = t;
      return Object.prototype.hasOwnProperty.call(r, e) ? r[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const r = d(t);
      return typeof r != "boolean" && typeof r != "number" && typeof r != "string" && o("Unsupported"), c((n) => n.updateSetting(e, r));
    }
  }),
  Network: S({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = et(e);
      return Kt(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = et(e), n = Yt(t);
      await Zt();
      const s = d(await c((a) => a.networkFetchStream(r)));
      (!s || typeof s != "object" || Array.isArray(s) || typeof s.streamId != "number" || !Number.isInteger(
        s.streamId
      )) && o("Invalid_request");
      const i = s.streamId;
      return de.set(i, n), S({
        streamId: i,
        async cancel() {
          de.delete(i), await c((a) => a.networkCancelStream(i));
        }
      });
    }
  }),
  UI: S({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, r) {
      const n = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(n)) && o("Invalid_request");
      const s = await c((a) => a.showToast(e, n)), i = d(s);
      return typeof i.key == "string" ? i.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return qe("panel", e, t);
    },
    async setTree(e, t) {
      const r = _e(e);
      await $e(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), qe("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), qe("popup", e, t);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(e, t) {
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await c((r) => r.setSurfaceVisible(e, t));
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
      await c((r) => r.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const r = _e(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = _e(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return D("key", e);
    }
  }),
  App: S({
    navigate(e) {
      return c((t) => t.navigate(Qe(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Qe(e)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return c((e) => e.navigateBack());
    },
    navigateForward() {
      return c((e) => e.navigateForward());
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
      return he("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return he("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return he("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return D("settings", e);
    },
    onThemeModeChanged(e) {
      return D("theme", e);
    },
    onGraphChanged(e) {
      return D("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return D("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = d(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: S({
    registerEditorCommand(e, t) {
      if (!ee) return Promise.reject(new E("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((s) => {
        const i = s.codePointAt(0);
        return i < 32 || i >= 127 && i <= 159;
      })) && o("Invalid_request"), (j(r.key) > 64 || j(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (s) => s.registerEditorCommand(
          n,
          (i) => ye(i, async () => {
            const a = await t();
            return d(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: x });
Object.defineProperty(globalThis, "console", {
  value: S({
    log: (...e) => K("info", e),
    info: (...e) => K("info", e),
    warn: (...e) => K("warn", e),
    error: (...e) => K("error", e),
    debug: (...e) => K("debug", e)
  })
});
async function ht() {
  for (; ; ) {
    for (; te.size; ) await Promise.allSettled([...te]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), te.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ye(e, t) {
  J && o("Invalid_request"), J = e;
  try {
    const r = await t();
    return Ue && (Ue = !1, gt()), await ht(), r;
  } finally {
    try {
      for (; ue.length; ) {
        const r = ue.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (Q) {
        const r = Q;
        Q = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ue.length = 0, Be = 0, Q = 0, J = null;
    }
  }
}
async function ur(e) {
  if (ee && o("Invalid_request"), Oe) return [];
  ee = !0;
  try {
    return await ye(e, async () => {
      re = Ct(await c((r) => r.getPluginInfo())), Oe = !0;
      const t = [];
      for (const r of Te.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(re);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await ht(), [];
    });
  } catch (t) {
    for (const r of Te.splice(0))
      r.reject(t);
    throw t;
  } finally {
    ee = !1;
  }
}
const P = ["U", "R", "F", "D", "L", "B"], rt = ["", "'", "2"], V = 34, ce = 4, Y = V * 3 + ce * 2, Fe = 12, T = Y + Fe, A = 20, ze = A * 2 + Y * 4 + Fe * 3, Me = A * 2 + Y * 3 + Fe * 2, nt = "#111c2df2", ot = "#31445f", L = "#e5edf7", X = "#91a4bd", Ae = "#38bdf8", Jt = "#172335", er = "#0f172a", H = x.state(0), we = x.state(0), R = x.state([]), ke = x.state([]), q = x.state("U"), G = x.state("Solved cube. Scramble it or click a face/button to turn."), p = { scale: 1, offsetX: 0, offsetY: 0, panelWidth: 272, compact: !1 };
let $ = null, it = 0, st = 0, xe = 2654435769;
const Pe = {
  U: "#f8fafc",
  R: "#dc2626",
  F: "#16a34a",
  D: "#facc15",
  L: "#f97316",
  B: "#2563eb"
}, tr = /* @__PURE__ */ new Set(["U", "D"]), rr = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 }, pt = [
  { face: "U", x: A + T, y: A },
  { face: "L", x: A, y: A + T },
  { face: "F", x: A + T, y: A + T },
  { face: "R", x: A + T * 2, y: A + T },
  { face: "B", x: A + T * 3, y: A + T },
  { face: "D", x: A + T, y: A + T * 2 }
], bt = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] }
}, mt = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], nr = (e, t) => [
  e[1] * t[2] - e[2] * t[1],
  e[2] * t[0] - e[0] * t[2],
  e[0] * t[1] - e[1] * t[0]
], at = (e, t) => {
  const r = nr(e, t), n = mt(e, t);
  return [
    -r[0] + e[0] * n,
    -r[1] + e[1] * n,
    -r[2] + e[2] * n
  ];
}, vt = (e, t) => `${e.join(",")}|${t.join(",")}`, De = [], wt = /* @__PURE__ */ new Map();
for (const e of P) {
  const t = bt[e];
  for (let r = 0; r < 3; r += 1)
    for (let n = 0; n < 3; n += 1) {
      const s = [0, 0, 0];
      for (let i = 0; i < 3; i += 1)
        s[i] = t.normal[i] + (n - 1) * t.right[i] + (r - 1) * t.down[i];
      wt.set(vt(s, t.normal), De.length), De.push({ position: s, normal: [...t.normal] });
    }
}
function Ve() {
  return P.flatMap((e) => Array(9).fill(e));
}
let ne = Ve();
function or(e, t) {
  const r = bt[t].normal, n = [...e];
  return De.forEach((s, i) => {
    if (mt(s.position, r) !== 1) return;
    const a = at(r, s.position), f = at(r, s.normal), m = wt.get(vt(a, f));
    m !== void 0 && (n[m] = e[i]);
  }), n;
}
function Le(e) {
  const t = e.endsWith("2") ? 2 : e.endsWith("'") ? 3 : 1;
  for (let r = 0; r < t; r += 1) ne = or(ne, e[0]);
}
function W() {
  return ne.every((e, t) => e === P[Math.floor(t / 9)]);
}
function je() {
  return xe = Math.imul(xe, 1664525) + 1013904223 >>> 0, xe / 4294967296;
}
function B(e, t) {
  return `${e}${t}`;
}
function ir(e) {
  if (e.endsWith("2")) return e;
  const t = e[0];
  return B(t, e.endsWith("'") ? "" : "'");
}
function sr() {
  const e = {};
  for (const t of P) {
    const r = rr[t] * 9;
    e[t] = ne.slice(r, r + 9);
  }
  return e;
}
function kt(e) {
  if (W()) {
    G.value = R.value.length ? `Solved in ${R.value.length} turns. Scramble again or reset.` : "Solved cube. Scramble it or click a face/button to turn.";
    return;
  }
  G.value = e ?? "Keep turning. Click a sticker for a clockwise face turn, or use notation buttons.";
}
function F(e) {
  Le(e), R.value = [...R.value, e], H.value += 1, kt(`${e} applied. ${W() ? "Solved!" : "Cube is still mixed."}`);
}
function ct() {
  const e = R.value, t = e[e.length - 1];
  if (!t) {
    G.value = "Nothing to undo yet.", H.value += 1;
    return;
  }
  Le(ir(t)), R.value = e.slice(0, -1), H.value += 1, kt(`Undid ${t}.`);
}
function lt() {
  ne = Ve(), R.value = [], ke.value = [], H.value += 1, G.value = "Solved cube. Scramble it or click a face/button to turn.";
}
function ut() {
  ne = Ve();
  const e = [];
  let t = null;
  for (let r = 0; r < 18; r += 1) {
    let n = P[Math.floor(je() * P.length)];
    for (; n === t; ) n = P[Math.floor(je() * P.length)];
    const s = rt[Math.floor(je() * rt.length)];
    e.push(B(n, s)), t = n;
  }
  for (const r of e) Le(r);
  R.value = [], ke.value = e, H.value += 1, G.value = "Scrambled. Solve it with face clicks or notation buttons.";
}
function ar(e, t) {
  for (const r of pt)
    if (e >= r.x && e < r.x + Y && t >= r.y && t < r.y + Y) return r;
  return null;
}
function Se(e, t) {
  const r = p.scale || 1;
  return { x: e * r + p.offsetX, y: t * r + p.offsetY };
}
function cr(e) {
  const t = e;
  if (!t || typeof t.x != "number" || typeof t.y != "number") return null;
  const r = p.scale || 1;
  return ar(t.x / r, t.y / r)?.face ?? null;
}
function It(e, t) {
  const r = e < 560 || t < 560, n = r ? 150 : e < 760 ? 200 : 292;
  p.panelWidth = n, p.compact = r;
  const s = Math.max(80, r ? e - 24 : e - n - 54), i = Math.max(140, r ? t - 186 : t - 16), a = Math.max(0.18, Math.min(1.08, Math.min(s / ze, i / Me)));
  p.scale = a, p.offsetX = 12 + Math.max(0, (s - ze * a) / 2), p.offsetY = 8 + Math.max(0, (i - Me * a) / 2), we.value += 1;
}
async function lr() {
  try {
    const t = (await x.App.getHostInfo())?.viewport, r = typeof t?.width == "number" && t.width > 0 ? t.width : 1150, n = typeof t?.height == "number" && t.height > 0 ? t.height : 760;
    It(r, n);
  } catch {
    p.scale = 0.9, p.offsetX = 20, p.offsetY = 8, we.value += 1;
  }
}
function I(e, t, r = "outline") {
  return l.button({ label: e, variant: r, onPress: t });
}
function Ce(e, t) {
  return l.row({ main: "space-between", cross: "center" }, [
    l.text({ content: e, size: 12, color: X }),
    l.text({ content: t, size: 12, weight: 650, color: L })
  ]);
}
x.ready(async () => {
  async function e() {
    await lr(), await x.UI.setPopupVisible("main", !0);
  }
  await x.App.registerToolbarItem(
    { key: "rubiks-cube-game", label: "Open Rubik's Cube", icon: "grid-3x3" },
    e
  ), await x.App.registerCommandPalette(
    { key: "rubiks-cube-game-open", label: "Rubik's Cube: open game" },
    e
  ), await x.UI.popup({ key: "main", title: "Rubik's Cube", width: 1, height: 1, chrome: "frameless" }, () => {
    H.value, we.value;
    const t = p.scale, r = (g) => g * t, n = (g) => Math.max(1, Math.round(r(g))), s = sr(), i = R.value, a = i.length ? i[i.length - 1] : null, f = a ? a[0] : null, m = [
      l.positioned({
        key: "viewport-probe",
        x: 0,
        y: 0,
        measure: !0,
        child: l.column({ widthViewport: 1, heightViewport: 1 }, [])
      }),
      l.positioned({
        key: "net-surface",
        x: 0,
        y: 0,
        child: l.column({ width: n(ze), height: n(Me), background: Jt, borderColor: "#29415f", borderWidth: n(2), cornerRadius: n(14) }, [])
      })
    ];
    for (const g of pt) {
      const h = g.face === f;
      m.push(l.positioned({
        key: `face-shell-${g.face}`,
        x: r(g.x - 3),
        y: r(g.y - 3),
        child: l.column({
          width: n(Y + 6),
          height: n(Y + 6),
          background: h ? "#0ea5e733" : "#00000000",
          borderColor: h ? Ae : "#26374f",
          borderWidth: n(h ? 3 : 1),
          cornerRadius: n(8)
        }, [])
      })), s[g.face].forEach((w, C) => {
        const ge = Math.floor(C / 3), Xe = C % 3, O = w, Z = C === 4;
        m.push(l.positioned({
          key: `sticker-${g.face}-${C}`,
          x: r(g.x + Xe * (V + ce)),
          y: r(g.y + ge * (V + ce)),
          child: l.column({
            width: n(V),
            height: n(V),
            background: Pe[O],
            borderColor: er,
            borderWidth: n(1),
            cornerRadius: n(5)
          }, [])
        })), Z && m.push(l.positioned({
          key: `center-${g.face}`,
          x: r(g.x + V + ce + 12),
          y: r(g.y + V + ce + 9),
          child: l.text({ content: g.face, size: n(12), weight: 800, color: tr.has(O) ? "#111827" : "#f8fafc" })
        }));
      });
    }
    const k = i.slice(-10), _ = k.length ? k.join(" ") : "No turns yet.", U = ke.value.length ? ke.value.join(" ") : "No active scramble.", N = [
      l.row({ gap: 6, flexWrap: !0, cross: "center" }, [
        l.text({ content: `Face: ${q.value}`, size: 12, weight: 800, color: Pe[q.value] }),
        I("Change", () => {
          const g = P.indexOf(q.value);
          q.value = P[(g + 1) % P.length], H.value += 1;
        }, "outline")
      ]),
      l.row({ gap: 6, flexWrap: !0 }, [
        I("Clockwise", () => F(B(q.value, "")), "primary"),
        I("Inverse", () => F(B(q.value, "'")), "outline"),
        I("Half turn", () => F(B(q.value, "2")), "outline")
      ])
    ], z = I("Close", () => void x.UI.setPopupVisible("main", !1), "outline"), oe = l.column({ gap: 8, padding: 10, widthViewport: 1, background: nt, borderColor: ot, borderWidth: 1 }, [
      l.row({ main: "space-between", cross: "center" }, [
        l.text({ content: "Rubik's Cube", size: 16, weight: 750, color: L }),
        l.text({ content: W() ? "solved" : "mixed", size: 11, weight: 700, color: W() ? "#34d399" : Ae }),
        z
      ]),
      l.text({ content: G.value, size: 12, color: L, lineHeight: 17 }),
      l.row({ gap: 6, flexWrap: !0 }, [
        I("Scramble", ut, "primary"),
        I("Undo", ct, "outline"),
        I("Reset", lt, "outline")
      ]),
      l.row({ gap: 6, flexWrap: !0, cross: "center" }, [
        l.text({ content: `Face: ${q.value}`, size: 12, weight: 800, color: Pe[q.value] }),
        I("Change", () => {
          const g = P.indexOf(q.value);
          q.value = P[(g + 1) % P.length], H.value += 1;
        }, "outline"),
        I("Clockwise", () => F(B(q.value, "")), "primary"),
        I("Inverse", () => F(B(q.value, "'")), "outline"),
        I("Half", () => F(B(q.value, "2")), "outline")
      ]),
      l.row({ gap: 10, flexWrap: !0 }, [
        l.text({ content: `Turns ${i.length}`, size: 11, color: X }),
        l.text({ content: `Last ${a ?? "—"}`, size: 11, color: X })
      ])
    ]), _t = l.column({ gap: 11, padding: 16, width: p.panelWidth, background: nt, borderColor: ot, borderWidth: 1, cornerRadius: 16 }, [
      l.row({ main: "space-between", cross: "center" }, [
        l.text({ content: "Rubik's Cube", size: 20, weight: 750, color: L }),
        l.text({ content: W() ? "solved" : "mixed", size: 11, weight: 700, color: W() ? "#34d399" : Ae }),
        z
      ]),
      l.text({ content: G.value, size: 13, color: W() && i.length ? "#6ee7b7" : L, lineHeight: 19 }),
      l.column({ gap: 7 }, [
        Ce("Turns", String(i.length)),
        Ce("Last turn", a ?? "—"),
        Ce("State", W() ? "Solved" : "Mixed")
      ]),
      l.row({ gap: 8, flexWrap: !0 }, [
        I("Scramble", ut, "primary"),
        I("Undo", ct, "outline"),
        I("Reset", lt, "outline")
      ]),
      l.column({ gap: 7 }, [
        l.text({ content: "Face turns", size: 11, weight: 700, color: X }),
        ...N
      ]),
      ...p.compact ? [] : [
        l.column({ gap: 6 }, [
          l.text({ content: "Scramble", size: 11, weight: 700, color: X }),
          l.text({ content: U, size: 11, color: L, mono: !0, lineHeight: 16 })
        ]),
        l.column({ gap: 6 }, [
          l.text({ content: "Latest turns", size: 11, weight: 700, color: X }),
          l.text({ content: _, size: 11, color: L, mono: !0, lineHeight: 16 })
        ]),
        l.text({ content: "Click any sticker to turn that face clockwise, or select a face and apply clockwise, inverse, or half turns in standard notation.", size: 11, color: X, lineHeight: 16 })
      ]
    ]), qt = p.compact ? oe : _t;
    return l.overlay([
      l.canvas({
        children: m,
        background: "#1f2937",
        offsetX: p.offsetX,
        offsetY: p.offsetY,
        scale: 1,
        panEnabled: !1,
        onViewport: (g) => {
          const h = g;
          !h || typeof h.offsetX != "number" || (p.offsetX = h.offsetX, p.offsetY = h.offsetY ?? p.offsetY);
        },
        onMeasure: (g) => {
          const w = g?.measurements?.["viewport-probe"];
          typeof w?.width == "number" && typeof w.height == "number" && w.width > 0 && w.height > 0 && (Math.abs(w.width - it) > 1 || Math.abs(w.height - st) > 1) && (it = w.width, st = w.height, It(w.width, w.height));
        },
        onPointer: (g) => {
          const h = g, w = cr(g);
          if (h?.type === "down") {
            if (typeof h.x != "number" || typeof h.y != "number") {
              $ = null;
              return;
            }
            const O = Se(h.x, h.y);
            $ = { face: w, screenX: O.x, screenY: O.y, mode: w ? "turn" : "pan" };
            return;
          }
          if (h?.type === "cancel") {
            $ = null;
            return;
          }
          if (h?.type === "move") {
            const O = $;
            if (!O || O.mode !== "pan" || typeof h.x != "number" || typeof h.y != "number") return;
            const Z = Se(h.x, h.y);
            p.offsetX += Z.x - O.screenX, p.offsetY += Z.y - O.screenY, $ = { ...O, screenX: Z.x, screenY: Z.y }, we.value += 1;
            return;
          }
          if (h?.type !== "up") return;
          const C = $;
          if ($ = null, !C || C.mode !== "turn" || !C.face || w !== C.face || typeof h.x != "number" || typeof h.y != "number") return;
          const ge = Se(h.x, h.y);
          Math.hypot(ge.x - C.screenX, ge.y - C.screenY) <= 8 && F(B(C.face, ""));
        }
      }),
      l.align({ alignment: p.compact ? "bottom" : "top-trailing", child: l.column({ padding: p.compact ? 6 : 18 }, [l.scroll(qt)]) })
    ]);
  });
});
export {
  ur as run
};
