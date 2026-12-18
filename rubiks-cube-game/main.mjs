const Fe = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class T extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const wt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new T(e);
}
function P(e) {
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
  function i(a) {
    const u = P(a);
    return r += u, (u > 32768 || r > 65536) && o("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (r += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || n.has(a)) && o("Invalid_request");
    const h = Array.isArray(a), k = Object.getPrototypeOf(a);
    (h ? k !== Array.prototype : k !== Object.prototype && k !== null) && o("Invalid_request"), n.add(a);
    try {
      const I = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(I).some((M) => typeof M != "string") && o("Invalid_request"), h)
        return a.length > 4096 && o("Resource_limit"), Object.keys(I).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (M, R) => {
          const ee = I[String(R)];
          return (!ee || !("value" in ee)) && o("Invalid_request"), s(ee.value, u + 1);
        });
      const E = /* @__PURE__ */ Object.create(null);
      for (const M of Object.keys(I)) {
        const R = I[M];
        "value" in R || o("Invalid_request"), R.value !== void 0 && (E[i(M)] = s(R.value, u + 1));
      }
      return E;
    } finally {
      n.delete(a);
    }
  }
  return s(e, 0);
}
function f(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return d(e), e.length || o("Invalid_request"), e;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function Le(e) {
  if (e === void 0) return !1;
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function It(e) {
  typeof e != "string" && o("Invalid_request"), d(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function j(e) {
  return new Proxy(Object.freeze(e), {
    get(t, r, n) {
      if (r !== "then")
        return typeof r == "string" && !Object.prototype.hasOwnProperty.call(t, r) && o("Unsupported"), Reflect.get(t, r, n);
    }
  });
}
function it(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function me(e) {
  const t = d(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    ["properties", "schema"].includes(r) && o("Unsupported"), r === "customUUID" ? (typeof n != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      n
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(r) || typeof n != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function se(e, t = !1) {
  const r = d(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  const n = Object.entries(r);
  n.length > 32 && o("Resource_limit");
  for (const [i, s] of n)
    ne(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(n);
}
function _t(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [r, n] of Object.entries(t))
    (r === "uuid" || r === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(r) || typeof n != "boolean") && o("Invalid_request"), r === "keepUUID" && n && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function qt(e) {
  const t = d(e);
  let r = 0, n = 0;
  const i = (s) => {
    ++r > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(u) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = se(
      "properties" in s ? s.properties : {}
    );
    return n += Object.keys(a).length, n > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: U(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Ve(e) {
  const t = d(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((r) => r !== "properties")) && o("Invalid_request"), se("properties" in t ? t.properties : {});
}
function ne(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), P(e) > 64 && o("Resource_limit"), e;
}
function U(e) {
  return typeof e != "string" && o("Invalid_request"), d(e);
}
function At(e, t, r = !1) {
  if (e === void 0) return;
  const n = d(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  for (const [i, s] of Object.entries(n))
    t.includes(i) || o("Invalid_request"), r && typeof s != "boolean" && o("Invalid_request"), (!r || s !== !1) && o("Unsupported");
}
function xt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > Fe.length || t.some((r) => !Fe.includes(r)) || new Set(t).size !== t.length) && o("Invalid_request"), j({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let X = null, Q = null, xe = !1, Z = !1;
const Y = /* @__PURE__ */ new Set(), Pe = [], ae = [];
let je = 0;
function Re(e) {
  return Y.add(e), Promise.prototype.then.call(
    e,
    () => Y.delete(e),
    () => Y.delete(e)
  ), e;
}
class Pt extends Promise {
  then(t, r) {
    return Re(super.then(t, r));
  }
}
function c(e) {
  if (!X) return Promise.reject(new T("Invalid_request"));
  const t = e(X).catch((r) => {
    throw typeof r == "string" && wt.has(r) ? new T(r) : r;
  });
  return Re(t);
}
function jt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new T("Unsupported")) : xe ? e === void 0 ? Promise.resolve() : Promise.reject(new T("Unsupported")) : new Pt(
    (t, r) => Pe.push({ callback: e, resolve: t, reject: r })
  );
}
const St = 32, Ct = 8192, Ot = 2048;
let G = 0;
function Tt(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(d(e));
  } catch (t) {
    if (t instanceof T) return `<${t.code}>`;
    throw t;
  }
}
function Bt(e, t) {
  let r = 0, n = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (r + a > t) break;
    n += i, r += a;
  }
  return n;
}
function L(e, t) {
  if (ae.length >= St) {
    G++;
    return;
  }
  const r = Bt(
    t.map(Tt).join(" "),
    Ot
  ), n = P(r);
  if (je + n > Ct) {
    G++;
    return;
  }
  je += n, ae.push({ level: e, text: r });
}
function Ke(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const r = d({ query: e, inputs: t });
  return c(
    (n) => n.datascriptQuery(r.query, r.inputs)
  );
}
function Et(e) {
  const t = d(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const r of Object.keys(t)) r !== "text" && o("Unsupported");
  return c((r) => r.querySimple(t));
}
const Ue = /* @__PURE__ */ new Map(), pe = /* @__PURE__ */ new Map(), ge = /* @__PURE__ */ new Map();
function Rt(e) {
  let t = "";
  for (const r of e) t += `${r.length}:${r}`;
  return t;
}
function Ut(e) {
  return c(
    (t) => t.allocateCallback(
      (r, n) => ue(r, async () => (await e(n ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function zt(e, t, r) {
  const n = Rt(e);
  r.set(n, t);
  let i = pe.get(n);
  return i || (i = Ut((s) => {
    const a = Ue.get(n);
    if (a) return a(s);
  }), pe.set(n, i)), i;
}
function st(e) {
  Ue.delete(e);
  const t = pe.get(e);
  return t ? (pe.delete(e), t) : null;
}
function at(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((r) => r.releaseCallbacks(t))).catch(
    (t) => L("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function Dt(e, t) {
  const r = ge.get(e), n = [];
  for (const i of t.keys())
    if (!r || !r.has(i)) {
      const s = st(i);
      s && n.push(s);
    }
  at(n);
}
function Wt(e, t) {
  const r = [];
  for (const n of [...ge.get(e) ?? []])
    if (!t.has(n)) {
      const i = st(n);
      i && r.push(i);
    }
  for (const [n, i] of t) Ue.set(n, i);
  t.size === 0 ? ge.delete(e) : ge.set(e, new Set(t.keys())), at(r);
}
async function he(e, t, r, n) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ce.has(e))
    return await he(e.value, t, r, n);
  if (typeof e == "function")
    return { slot: await zt(r, e, n) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return P(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await he(e[s], t + 1, [...r, String(s)], n));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      P(a) > 128 && o("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await he(u, t + 1, [...r, a], n));
    }
    return s;
  }
  o("Invalid_request");
}
const ze = /* @__PURE__ */ new Map();
let Se = !1, Ce = !1, Oe = !1;
function ct() {
  if (ze.size !== 0) {
    if (!X) {
      Oe = !0;
      return;
    }
    Ce = !0, !Se && (Se = !0, Re(Promise.resolve().then(Mt)));
  }
}
async function De(e, t) {
  const r = /* @__PURE__ */ new Map();
  try {
    const n = await he(await t(), 0, [e], r);
    await c((i) => i.setUiTree(e, n)), Wt(e, r);
  } catch (n) {
    throw Dt(e, r), n;
  }
}
async function Mt() {
  for (; Ce; ) {
    Ce = !1;
    for (const [e, t] of ze)
      try {
        await De(e, t);
      } catch (r) {
        L("error", [r instanceof Error ? r : String(r)]);
      }
  }
  Se = !1;
}
const ce = /* @__PURE__ */ new WeakSet();
function Ht(e) {
  let t = e;
  const r = {
    get value() {
      return t;
    },
    set value(n) {
      Object.is(n, t) || (t = n, ct());
    }
  };
  return ce.add(r), r;
}
function ve(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), P(e) > 64 && o("Resource_limit"), e;
}
function p(e, t) {
  for (const r of Object.keys(e))
    t.includes(r) || o("Invalid_request");
}
function y(e, t) {
  return Object.freeze({ type: e, ...t });
}
const l = j({
  text(e) {
    return typeof e == "string" ? y("text", { content: e }) : (p(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), y("text", e));
  },
  button(e) {
    return p(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), y("button", e);
  },
  input(e) {
    return p(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), y("text-input", e);
  },
  checkbox(e) {
    return p(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), y("checkbox", e);
  },
  link(e) {
    return p(e, ["label", "url"]), y("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? y("column", { children: e }) : (p(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), y("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? y("row", { children: e }) : (p(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ce.has(e.flexWrap) && o("Invalid_request"), y("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return y("grid", { columns: 1, children: e });
    p(e, ["columns", "gap", "padding", "children"]);
    const r = e.columns;
    return typeof r != "number" && !(r !== null && typeof r == "object" && ce.has(r)) && o("Invalid_request"), y("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return p(e, ["diameter", "fill", "stroke", "strokeWidth"]), y("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return p(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), y("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? y("overlay", { children: e }) : (p(e, ["alignment", "children"]), y("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return p(e, ["alignment", "child"]), y("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return p(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), y("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ce.has(t)) && o("Invalid_request"), y("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? y("canvas", { children: e }) : (p(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), y("canvas", {
      ...e,
      children: t ?? e.children
    }));
  },
  positioned(e) {
    return p(e, ["key", "x", "y", "measure", "child"]), e.measure !== void 0 && typeof e.measure != "boolean" && o("Invalid_request"), Object.freeze({ type: "node", ...e });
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
    return p(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), y("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return p(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), y("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return p(e, ["tex", "display", "color", "fontSize"]), y("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? y("rich-text", { runs: e }) : (p(e, ["runs"]), y("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return p(e, ["key", "group", "child"]), y("drop-target", e);
  },
  dragSource(e) {
    p(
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
    return p(e, ["uuid", "editable"]), y("block", e);
  }
});
function fe(e, t, r) {
  if (!Z) return Promise.reject(new T("Unsupported"));
  typeof r != "function" && o("Invalid_request");
  const n = d(t);
  (!n || typeof n.key != "string" || typeof n.label != "string" || !n.key.length || !n.label.length || n.key.length > 64 || n.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(n.key)) && o("Invalid_request"), e === "shortcut" && typeof n.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: n.key,
    label: n.label
  };
  return typeof n.icon == "string" && (i.icon = n.icon), typeof n.text == "string" && n.text.length > 0 && n.text.length <= 8 && (i.text = n.text), n.flip === !0 && (i.flip = !0), typeof n.binding == "string" && (i.binding = n.binding), c(
    (s) => s.registerChrome(
      d(i),
      (a, u) => ue(a, async () => (await r(u), []))
    )
  );
}
function Ge(e) {
  const t = d(e);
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
const oe = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Xe = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function z(e, t) {
  return typeof t != "function" && o("Invalid_request"), oe[e].push(t), Xe[e] ? Promise.resolve() : c(
    (r) => r.subscribeEvent(
      e,
      (n, i) => ue(n, async () => {
        const s = d(i);
        for (const a of oe[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Xe[e] = !0;
    },
    (r) => {
      const n = oe[e].indexOf(t);
      throw n >= 0 && oe[e].splice(n, 1), r;
    }
  );
}
const Nt = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], $t = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function Ze(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  for (const u of Object.keys(r))
    ["url", "method", "headers", "body"].includes(u) || o("Invalid_request");
  const n = typeof r.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(r.url)?.[1] : void 0;
  (typeof r.url != "string" || n === void 0 || n.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(n)) && o("Invalid_request"), P(r.url) > 2048 && o("Resource_limit");
  const i = r.method === void 0 ? "GET" : String(r.method).toUpperCase();
  Nt.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (r.headers !== void 0) {
    (!r.headers || typeof r.headers != "object" || Array.isArray(r.headers)) && o("Invalid_request");
    const u = Object.entries(r.headers);
    u.length > 32 && o("Resource_limit");
    const h = /* @__PURE__ */ new Set();
    for (const [k, I] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(k) || P(k) > 64 || typeof I != "string" || /[\u0000-\u001f\u007f]/.test(I)) && o("Invalid_request"), P(I) > 2048 && o("Resource_limit");
      const E = k.toLowerCase();
      ($t.has(E) || h.has(E)) && o("Invalid_request"), h.add(E), s[k] = I;
    }
  }
  r.body !== void 0 && (typeof r.body != "string" && o("Invalid_request"), P(r.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: r.url, method: i, headers: s };
  return typeof r.body == "string" && (a.body = r.body), d(a);
}
function Ft(e) {
  const t = d(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const r = t;
  return (typeof r.status != "number" || !Number.isInteger(r.status) || !r.headers || typeof r.headers != "object" || Array.isArray(r.headers) || typeof r.body != "string") && o("Invalid_request"), j({
    status: r.status,
    headers: it(r.headers),
    body: r.body
  });
}
const le = /* @__PURE__ */ new Map();
let re = null;
function Lt(e) {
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
async function Vt(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const r = le.get(t);
  if (!r) return;
  const n = e.type;
  n === "response" && r.onResponse ? await r.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: it(
      e.headers || {}
    )
  }) : n === "chunk" && r.onChunk ? await r.onChunk(typeof e.chunk == "string" ? e.chunk : "") : n === "done" ? (le.delete(t), r.onDone && await r.onDone({ truncated: e.truncated === !0 })) : n === "error" && (le.delete(t), r.onError && await r.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Kt() {
  if (!re) {
    const e = z(
      "network",
      (t) => Vt(t)
    );
    re = e, e.catch(() => {
      re === e && (re = null);
    });
  }
  return re;
}
function Gt(e, t) {
  const r = d(t), n = ["key", "title", "width", "height", "chrome"];
  (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).some((s) => !n.includes(s)) || typeof r.key != "string" || typeof r.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.title.length || r.width !== void 0 && (typeof r.width != "number" || r.width <= 0 || r.width > 1) || r.height !== void 0 && (typeof r.height != "number" || r.height <= 0 || r.height > 1) || r.chrome !== void 0 && r.chrome !== "framed" && r.chrome !== "frameless") && o("Invalid_request"), (P(r.key) > 64 || P(r.title) > 128) && o("Resource_limit");
  const i = { key: r.key, title: r.title, kind: e };
  return typeof r.width == "number" && (i.width = r.width), typeof r.height == "number" && (i.height = r.height), typeof r.chrome == "string" && (i.chrome = r.chrome), i;
}
async function ke(e, t, r) {
  r !== void 0 && typeof r != "function" && o("Invalid_request");
  const n = Gt(e, t), i = n.key;
  await c((s) => s.registerSurface(n)), r !== void 0 && (await De(i, r), ze.set(i, r));
}
function v(e, ...t) {
  const r = d([e, ...t]);
  return c((n) => n.graphSchema(r));
}
const de = /* @__PURE__ */ new Set();
function Ye(e) {
  typeof e != "function" && o("Invalid_request"), (!Q?.grantedCapabilities.includes("graph_read") || !Q.grantedCapabilities.includes("db_query")) && o("Permission_denied"), oe.db.length || z("db", async (r) => {
    for (const n of [...de])
      de.has(n) && await n(r);
  });
  const t = (r) => e(r);
  return de.add(t), () => {
    de.delete(t);
  };
}
const A = j({
  ready: jt,
  get baseInfo() {
    return Q || o("Invalid_request"), Q;
  },
  Editor: j({
    getAllTags: () => v("getAllTags"),
    getAllProperties: () => v("getAllProperties"),
    getTagsByName: (e) => v("getTagsByName", e),
    getTag: (e) => v("getTag", f(e)),
    getTagObjects: (e) => v("getTagObjects", f(e)),
    getProperty: (e) => v("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: r, ...n } = t;
      if (r === void 0)
        return v("createTag", e, n);
      const i = d(r);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), ne(s.name);
      return v("createTagWithProperties", e, n, i);
    },
    upsertProperty(e, t = {}, r = {}) {
      return v("upsertProperty", e, t, r);
    },
    removeProperty: (e) => v("removeProperty", e),
    addBlockTag(e, t) {
      return v("addBlockTag", f(e), f(t));
    },
    removeBlockTag(e, t) {
      return v("removeBlockTag", f(e), f(t));
    },
    addTagProperty(e, t) {
      return v("addTagProperty", f(e), f(t));
    },
    removeTagProperty(e, t) {
      return v("removeTagProperty", f(e), f(t));
    },
    addTagExtends(e, t) {
      return v("addTagExtends", f(e), f(t));
    },
    removeTagExtends(e, t) {
      return v("removeTagExtends", f(e), f(t));
    },
    setPropertyNodeTags(e, t) {
      return v("setPropertyNodeTags", f(e), t);
    },
    addPropertyValueChoices(e, t) {
      return v("addPropertyValueChoices", f(e), t.map(f));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return z("macro-render", e);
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
      const n = f(e), i = qt(t), s = _t(r);
      return c((a) => a.insertBatchBlock(n, i, s));
    },
    prependBlockInPage(e, t, r = {}) {
      const n = f(e), i = U(t), s = Ve(r);
      return c(
        (a) => a.insertPageBlock(n, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, r = {}) {
      const n = f(e), i = U(t), s = Ve(r);
      return c(
        (a) => a.insertPageBlock(n, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const r = f(e), n = se(t, !0);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const r = f(e), n = se(t);
      return c((i) => i.patchBlockProperties(r, n)).then(
        () => {
        }
      );
    },
    createBlock(e, t, r = {}) {
      const n = f(e), i = U(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...u } = s, h = se(a), k = me(u);
      return c(
        (I) => I.createBlockWithProperties(n, i, k, h)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const r = f(e), n = It(t);
      return c((i) => i.getBlockProperty(r, n));
    },
    getPageProperties(e) {
      const t = f(e);
      return c((r) => r.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = f(e);
      return c((r) => r.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = f(e);
      return c((r) => r.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = f(e);
      return c((r) => r.removeBlock(t));
    },
    moveBlock(e, t, r = {}) {
      const n = f(e), i = f(t), s = d(r);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(n, i, s));
    },
    createPage(e, t, r = {}) {
      const n = U(e), i = d(r);
      if (n.trim() || o("Invalid_request"), t !== void 0) {
        const s = d(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), me({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(n, i));
    },
    renamePage(e, t) {
      const r = f(e), n = U(t);
      return n.trim() || o("Invalid_request"), c((i) => i.renamePage(r, n));
    },
    deletePage(e) {
      const t = f(e);
      return c((r) => r.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = f(e);
      return c((r) => r.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = f(e);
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
      const r = Le(t), n = f(e);
      return c(
        (i) => r ? i.getBlockTree(n) : i.getBlock(n)
      );
    },
    getPage(e, t) {
      Le(t) && o("Unsupported");
      const r = f(e);
      return c((n) => n.getPage(r));
    },
    getBlockProperties(e) {
      const t = f(e);
      return c((r) => r.getBlockProperties(t));
    },
    insertBlock(e, t, r) {
      const n = f(e), i = U(t), s = me(r);
      return c((a) => a.insertBlock(n, i, s));
    },
    updateBlock(e, t, r = {}) {
      const n = f(e), i = U(t), s = d(r);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && o("Unsupported"), u !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [u, h] of Object.entries(a))
        ne(u), h !== null && !["string", "number", "boolean"].includes(typeof h) && o("Unsupported");
      return c(
        (u) => u.updateBlock(
          n,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, r, n) {
      const i = f(e), s = ne(t), a = d(r);
      if (a === null && o("Invalid_request"), Array.isArray(a) || n?.reset || n?.entityId) {
        const u = d(n ?? {});
        for (const [h, k] of Object.entries(u))
          (!["reset", "entityId"].includes(h) || typeof k != "boolean") && o("Invalid_request");
        return v(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), At(n, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const r = f(e), n = ne(t);
      return c((i) => i.removeBlockProperty(r, n));
    },
    getPageLinkedReferences(e) {
      const t = f(e);
      return c((r) => r.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return fe("block-context-menu", e, t);
    }
  }),
  DB: j({
    onChanged: Ye,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Ye(({ blocks: r, txData: n, txMeta: i }) => {
        const s = r.find((a) => a.uuid === e);
        if (s) return t(s, n, i);
      });
    },
    q: Ke,
    datascriptQuery: Ke,
    querySimple: Et
  }),
  state: Ht,
  ui: l,
  useSettingsSchema(e) {
    if (!Z) return Promise.reject(new T("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((r) => {
      const n = d(r);
      return (!n || typeof n != "object" || Array.isArray(n) || typeof n.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !["boolean", "number", "string", "enum"].includes(String(n.type))) && o("Invalid_request"), n.type === "enum" && !Array.isArray(n.choices) && o("Invalid_request"), n;
    });
    return c((r) => r.useSettingsSchema(t));
  },
  Settings: j({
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
  Network: j({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = Ze(e);
      return Ft(await c((r) => r.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const r = Ze(e), n = Lt(t);
      await Kt();
      const i = d(await c((a) => a.networkFetchStream(r)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return le.set(s, n), j({
        streamId: s,
        async cancel() {
          le.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: j({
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
      const i = await c((a) => a.showToast(e, n)), s = d(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ke("panel", e, t);
    },
    async setTree(e, t) {
      const r = ve(e);
      await De(r, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), ke("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), ke("popup", e, t);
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
      const r = ve(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfacePng(r, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const r = ve(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((n) => n.exportSurfaceSvg(r, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return z("key", e);
    }
  }),
  App: j({
    navigate(e) {
      return c((t) => t.navigate(Ge(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Ge(e)));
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
      return fe("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return fe("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return fe("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return z("settings", e);
    },
    onThemeModeChanged(e) {
      return z("theme", e);
    },
    onGraphChanged(e) {
      return z("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return z("link-hover", e);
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
  Commands: j({
    registerEditorCommand(e, t) {
      if (!Z) return Promise.reject(new T("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const r = d(e);
      (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).length !== 2 || typeof r.key != "string" || typeof r.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !r.label.length || Array.from(r.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (P(r.key) > 64 || P(r.label) > 128) && o("Resource_limit");
      const n = { key: r.key, label: r.label };
      return c(
        (i) => i.registerEditorCommand(
          n,
          (s) => ue(s, async () => {
            const a = await t();
            return d(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: A });
Object.defineProperty(globalThis, "console", {
  value: j({
    log: (...e) => L("info", e),
    info: (...e) => L("info", e),
    warn: (...e) => L("warn", e),
    error: (...e) => L("error", e),
    debug: (...e) => L("debug", e)
  })
});
async function lt() {
  for (; ; ) {
    for (; Y.size; ) await Promise.allSettled([...Y]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), Y.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function ue(e, t) {
  X && o("Invalid_request"), X = e;
  try {
    const r = await t();
    return Oe && (Oe = !1, ct()), await lt(), r;
  } finally {
    try {
      for (; ae.length; ) {
        const r = ae.shift();
        await c((n) => n.log(r.level, r.text));
      }
      if (G) {
        const r = G;
        G = 0, await c(
          (n) => n.log("warn", `${r} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      ae.length = 0, je = 0, G = 0, X = null;
    }
  }
}
async function sr(e) {
  if (Z && o("Invalid_request"), xe) return [];
  Z = !0;
  try {
    return await ue(e, async () => {
      Q = xt(await c((r) => r.getPluginInfo())), xe = !0;
      const t = [];
      for (const r of Pe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const n = r.callback?.(Q);
            return r.resolve(), n;
          }).then(
            () => r.resolve(),
            (n) => {
              throw r.reject(n), n;
            }
          )
        );
      return await Promise.all(t), await lt(), [];
    });
  } catch (t) {
    for (const r of Pe.splice(0))
      r.reject(t);
    throw t;
  } finally {
    Z = !1;
  }
}
const x = ["U", "R", "F", "D", "L", "B"], Qe = ["", "'", "2"], N = 34, ie = 4, V = N * 3 + ie * 2, We = 12, C = V + We, q = 20, Te = q * 2 + V * 4 + We * 3, Be = q * 2 + V * 3 + We * 2, Je = "#111c2df2", et = "#31445f", $ = "#e5edf7", F = "#91a4bd", we = "#38bdf8", Xt = "#172335", Zt = "#0f172a", W = A.state(0), ut = A.state(0), B = A.state([]), be = A.state([]), _ = A.state("U"), K = A.state("Solved cube. Scramble it or click a face/button to turn."), m = { scale: 1, offsetX: 0, offsetY: 0, panelWidth: 272, compact: !1 };
let ye = null, Ie = 2654435769;
const _e = {
  U: "#f8fafc",
  R: "#dc2626",
  F: "#16a34a",
  D: "#facc15",
  L: "#f97316",
  B: "#2563eb"
}, Yt = /* @__PURE__ */ new Set(["U", "D"]), Qt = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 }, ft = [
  { face: "U", x: q + C, y: q },
  { face: "L", x: q, y: q + C },
  { face: "F", x: q + C, y: q + C },
  { face: "R", x: q + C * 2, y: q + C },
  { face: "B", x: q + C * 3, y: q + C },
  { face: "D", x: q + C, y: q + C * 2 }
], dt = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] }
}, yt = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], Jt = (e, t) => [
  e[1] * t[2] - e[2] * t[1],
  e[2] * t[0] - e[0] * t[2],
  e[0] * t[1] - e[1] * t[0]
], tt = (e, t) => {
  const r = Jt(e, t), n = yt(e, t);
  return [
    -r[0] + e[0] * n,
    -r[1] + e[1] * n,
    -r[2] + e[2] * n
  ];
}, gt = (e, t) => `${e.join(",")}|${t.join(",")}`, Ee = [], ht = /* @__PURE__ */ new Map();
for (const e of x) {
  const t = dt[e];
  for (let r = 0; r < 3; r += 1)
    for (let n = 0; n < 3; n += 1) {
      const i = [0, 0, 0];
      for (let s = 0; s < 3; s += 1)
        i[s] = t.normal[s] + (n - 1) * t.right[s] + (r - 1) * t.down[s];
      ht.set(gt(i, t.normal), Ee.length), Ee.push({ position: i, normal: [...t.normal] });
    }
}
function Me() {
  return x.flatMap((e) => Array(9).fill(e));
}
let J = Me();
function er(e, t) {
  const r = dt[t].normal, n = [...e];
  return Ee.forEach((i, s) => {
    if (yt(i.position, r) !== 1) return;
    const a = tt(r, i.position), u = tt(r, i.normal), h = ht.get(gt(a, u));
    h !== void 0 && (n[h] = e[s]);
  }), n;
}
function He(e) {
  const t = e.endsWith("2") ? 2 : e.endsWith("'") ? 3 : 1;
  for (let r = 0; r < t; r += 1) J = er(J, e[0]);
}
function D() {
  return J.every((e, t) => e === x[Math.floor(t / 9)]);
}
function qe() {
  return Ie = Math.imul(Ie, 1664525) + 1013904223 >>> 0, Ie / 4294967296;
}
function O(e, t) {
  return `${e}${t}`;
}
function tr(e) {
  if (e.endsWith("2")) return e;
  const t = e[0];
  return O(t, e.endsWith("'") ? "" : "'");
}
function rr() {
  const e = {};
  for (const t of x) {
    const r = Qt[t] * 9;
    e[t] = J.slice(r, r + 9);
  }
  return e;
}
function pt(e) {
  if (D()) {
    K.value = B.value.length ? `Solved in ${B.value.length} turns. Scramble again or reset.` : "Solved cube. Scramble it or click a face/button to turn.";
    return;
  }
  K.value = e ?? "Keep turning. Click a sticker for a clockwise face turn, or use notation buttons.";
}
function H(e) {
  He(e), B.value = [...B.value, e], W.value += 1, pt(`${e} applied. ${D() ? "Solved!" : "Cube is still mixed."}`);
}
function rt() {
  const e = B.value, t = e[e.length - 1];
  if (!t) {
    K.value = "Nothing to undo yet.", W.value += 1;
    return;
  }
  He(tr(t)), B.value = e.slice(0, -1), W.value += 1, pt(`Undid ${t}.`);
}
function nt() {
  J = Me(), B.value = [], be.value = [], W.value += 1, K.value = "Solved cube. Scramble it or click a face/button to turn.";
}
function ot() {
  J = Me();
  const e = [];
  let t = null;
  for (let r = 0; r < 18; r += 1) {
    let n = x[Math.floor(qe() * x.length)];
    for (; n === t; ) n = x[Math.floor(qe() * x.length)];
    const i = Qe[Math.floor(qe() * Qe.length)];
    e.push(O(n, i)), t = n;
  }
  for (const r of e) He(r);
  B.value = [], be.value = e, W.value += 1, K.value = "Scrambled. Solve it with face clicks or notation buttons.";
}
function nr(e, t) {
  for (const r of ft)
    if (e >= r.x && e < r.x + V && t >= r.y && t < r.y + V) return r;
  return null;
}
function or(e) {
  const t = e;
  if (!t || typeof t.x != "number" || typeof t.y != "number") return null;
  const r = m.scale || 1;
  return nr(t.x / r, t.y / r)?.face ?? null;
}
async function ir() {
  try {
    const t = (await A.App.getHostInfo())?.viewport, r = typeof t?.width == "number" && t.width > 0 ? t.width : 1150, n = typeof t?.height == "number" && t.height > 0 ? t.height : 760, i = r < 560 || n < 560, s = i ? 150 : r < 760 ? 200 : 292;
    m.panelWidth = s, m.compact = i;
    const a = Math.max(80, i ? r - 24 : r - s - 54), u = Math.max(140, i ? n - 186 : n - 16), h = Math.max(0.18, Math.min(1.08, Math.min(a / Te, u / Be)));
    m.scale = h, m.offsetX = 12 + Math.max(0, (a - Te * h) / 2), m.offsetY = 8 + Math.max(0, (u - Be * h) / 2);
  } catch {
    m.scale = 0.9, m.offsetX = 20, m.offsetY = 8;
  }
  ut.value += 1;
}
function w(e, t, r = "outline") {
  return l.button({ label: e, variant: r, onPress: t });
}
function Ae(e, t) {
  return l.row({ main: "space-between", cross: "center" }, [
    l.text({ content: e, size: 12, color: F }),
    l.text({ content: t, size: 12, weight: 650, color: $ })
  ]);
}
A.ready(async () => {
  async function e() {
    await ir(), await A.UI.setPopupVisible("main", !0);
  }
  await A.App.registerToolbarItem(
    { key: "rubiks-cube-game", label: "Open Rubik's Cube", icon: "grid-3x3" },
    e
  ), await A.App.registerCommandPalette(
    { key: "rubiks-cube-game-open", label: "Rubik's Cube: open game" },
    e
  ), await A.UI.popup({ key: "main", title: "Rubik's Cube", width: 1, height: 1, chrome: "frameless" }, () => {
    W.value, ut.value;
    const t = m.scale, r = (g) => g * t, n = (g) => Math.max(1, Math.round(r(g))), i = rr(), s = B.value, a = s.length ? s[s.length - 1] : null, u = a ? a[0] : null, h = [
      l.positioned({
        key: "net-surface",
        x: 0,
        y: 0,
        child: l.column({ width: n(Te), height: n(Be), background: Xt, borderColor: "#29415f", borderWidth: n(2), cornerRadius: n(14) }, [])
      })
    ];
    for (const g of ft) {
      const b = g.face === u;
      h.push(l.positioned({
        key: `face-shell-${g.face}`,
        x: r(g.x - 3),
        y: r(g.y - 3),
        child: l.column({
          width: n(V + 6),
          height: n(V + 6),
          background: b ? "#0ea5e733" : "#00000000",
          borderColor: b ? we : "#26374f",
          borderWidth: n(b ? 3 : 1),
          cornerRadius: n(8)
        }, [])
      })), i[g.face].forEach((te, S) => {
        const Ne = Math.floor(S / 3), vt = S % 3, $e = te, kt = S === 4;
        h.push(l.positioned({
          key: `sticker-${g.face}-${S}`,
          x: r(g.x + vt * (N + ie)),
          y: r(g.y + Ne * (N + ie)),
          child: l.column({
            width: n(N),
            height: n(N),
            background: _e[$e],
            borderColor: Zt,
            borderWidth: n(1),
            cornerRadius: n(5)
          }, [])
        })), kt && h.push(l.positioned({
          key: `center-${g.face}`,
          x: r(g.x + N + ie + 12),
          y: r(g.y + N + ie + 9),
          child: l.text({ content: g.face, size: n(12), weight: 800, color: Yt.has($e) ? "#111827" : "#f8fafc" })
        }));
      });
    }
    const k = s.slice(-10), I = k.length ? k.join(" ") : "No turns yet.", E = be.value.length ? be.value.join(" ") : "No active scramble.", M = [
      l.row({ gap: 6, flexWrap: !0, cross: "center" }, [
        l.text({ content: `Face: ${_.value}`, size: 12, weight: 800, color: _e[_.value] }),
        w("Change", () => {
          const g = x.indexOf(_.value);
          _.value = x[(g + 1) % x.length], W.value += 1;
        }, "outline")
      ]),
      l.row({ gap: 6, flexWrap: !0 }, [
        w("Clockwise", () => H(O(_.value, "")), "primary"),
        w("Inverse", () => H(O(_.value, "'")), "outline"),
        w("Half turn", () => H(O(_.value, "2")), "outline")
      ])
    ], R = w("Close", () => void A.UI.setPopupVisible("main", !1), "outline"), ee = l.column({ gap: 8, padding: 10, widthViewport: 1, background: Je, borderColor: et, borderWidth: 1 }, [
      l.row({ main: "space-between", cross: "center" }, [
        l.text({ content: "Rubik's Cube", size: 16, weight: 750, color: $ }),
        l.text({ content: D() ? "solved" : "mixed", size: 11, weight: 700, color: D() ? "#34d399" : we }),
        R
      ]),
      l.text({ content: K.value, size: 12, color: $, lineHeight: 17 }),
      l.row({ gap: 6, flexWrap: !0 }, [
        w("Scramble", ot, "primary"),
        w("Undo", rt, "outline"),
        w("Reset", nt, "outline")
      ]),
      l.row({ gap: 6, flexWrap: !0, cross: "center" }, [
        l.text({ content: `Face: ${_.value}`, size: 12, weight: 800, color: _e[_.value] }),
        w("Change", () => {
          const g = x.indexOf(_.value);
          _.value = x[(g + 1) % x.length], W.value += 1;
        }, "outline"),
        w("Clockwise", () => H(O(_.value, "")), "primary"),
        w("Inverse", () => H(O(_.value, "'")), "outline"),
        w("Half", () => H(O(_.value, "2")), "outline")
      ]),
      l.row({ gap: 10, flexWrap: !0 }, [
        l.text({ content: `Turns ${s.length}`, size: 11, color: F }),
        l.text({ content: `Last ${a ?? "—"}`, size: 11, color: F })
      ])
    ]), bt = l.column({ gap: 11, padding: 16, width: m.panelWidth, background: Je, borderColor: et, borderWidth: 1, cornerRadius: 16 }, [
      l.row({ main: "space-between", cross: "center" }, [
        l.text({ content: "Rubik's Cube", size: 20, weight: 750, color: $ }),
        l.text({ content: D() ? "solved" : "mixed", size: 11, weight: 700, color: D() ? "#34d399" : we })
      ]),
      l.text({ content: K.value, size: 13, color: D() && s.length ? "#6ee7b7" : $, lineHeight: 19 }),
      l.column({ gap: 7 }, [
        Ae("Turns", String(s.length)),
        Ae("Last turn", a ?? "—"),
        Ae("State", D() ? "Solved" : "Mixed")
      ]),
      l.row({ gap: 8, flexWrap: !0 }, [
        w("Scramble", ot, "primary"),
        w("Undo", rt, "outline"),
        w("Reset", nt, "outline")
      ]),
      l.column({ gap: 7 }, [
        l.text({ content: "Face turns", size: 11, weight: 700, color: F }),
        ...M
      ]),
      ...m.compact ? [] : [
        l.column({ gap: 6 }, [
          l.text({ content: "Scramble", size: 11, weight: 700, color: F }),
          l.text({ content: E, size: 11, color: $, mono: !0, lineHeight: 16 })
        ]),
        l.column({ gap: 6 }, [
          l.text({ content: "Latest turns", size: 11, weight: 700, color: F }),
          l.text({ content: I, size: 11, color: $, mono: !0, lineHeight: 16 })
        ]),
        l.text({ content: "Click any sticker to turn that face clockwise, or select a face and apply clockwise, inverse, or half turns in standard notation.", size: 11, color: F, lineHeight: 16 })
      ],
      R
    ]), mt = m.compact ? ee : bt;
    return l.overlay([
      l.canvas({
        children: h,
        background: "#1f2937",
        offsetX: m.offsetX,
        offsetY: m.offsetY,
        scale: 1,
        panEnabled: !0,
        onViewport: (g) => {
          const b = g;
          !b || typeof b.offsetX != "number" || (m.offsetX = b.offsetX, m.offsetY = b.offsetY ?? m.offsetY);
        },
        onPointer: (g) => {
          const b = g, te = or(g);
          if (b?.type === "down") {
            ye = te && typeof b.x == "number" && typeof b.y == "number" ? { face: te, x: b.x, y: b.y } : null;
            return;
          }
          if (b?.type === "cancel") {
            ye = null;
            return;
          }
          if (b?.type !== "up") return;
          const S = ye;
          if (ye = null, !S || te !== S.face || typeof b.x != "number" || typeof b.y != "number") return;
          Math.hypot(b.x - S.x, b.y - S.y) <= 8 && H(O(S.face, ""));
        }
      }),
      l.align({ alignment: m.compact ? "bottom" : "top-trailing", child: l.column({ padding: m.compact ? 6 : 18 }, [l.scroll(mt)]) })
    ]);
  });
});
export {
  sr as run
};
