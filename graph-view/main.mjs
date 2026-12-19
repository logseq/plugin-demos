const dt = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class Z extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const Lt = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new Z(e);
}
function L(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function k(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(a) {
    const b = L(a);
    return n += b, (b > 32768 || n > 65536) && o("Resource_limit"), a;
  }
  function s(a, b) {
    if ((++t > 4096 || b > 16 || (n += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && o("Invalid_request");
    const P = Array.isArray(a), q = Object.getPrototypeOf(a);
    (P ? q !== Array.prototype : q !== Object.prototype && q !== null) && o("Invalid_request"), r.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((O) => typeof O != "string") && o("Invalid_request"), P)
        return a.length > 4096 && o("Resource_limit"), Object.keys(w).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (O, C) => {
          const F = w[String(C)];
          return (!F || !("value" in F)) && o("Invalid_request"), s(F.value, b + 1);
        });
      const M = /* @__PURE__ */ Object.create(null);
      for (const O of Object.keys(w)) {
        const C = w[O];
        "value" in C || o("Invalid_request"), C.value !== void 0 && (M[i(O)] = s(C.value, b + 1));
      }
      return M;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function v(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return k(e), e.length || o("Invalid_request"), e;
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function gt(e) {
  if (e === void 0) return !1;
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Vt(e) {
  typeof e != "string" && o("Invalid_request"), k(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function G(e) {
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
  const t = k(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function ke(e, t = !1) {
  const n = k(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    ve(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function Wt(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Gt(e) {
  const t = k(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const b of Object.keys(s))
      (b === "uuid" || b === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(b) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = ke(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: te(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function yt(e) {
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), ke("properties" in t ? t.properties : {});
}
function ve(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), L(e) > 64 && o("Resource_limit"), e;
}
function te(e) {
  return typeof e != "string" && o("Invalid_request"), k(e);
}
function Ft(e, t, n = !1) {
  if (e === void 0) return;
  const r = k(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function Xt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > dt.length || t.some((n) => !dt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), G({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let ge = null, pe = null, Fe = !1, ye = !1;
const he = /* @__PURE__ */ new Set(), Xe = [], _e = [];
let Ye = 0;
function Je(e) {
  return he.add(e), Promise.prototype.then.call(
    e,
    () => he.delete(e),
    () => he.delete(e)
  ), e;
}
class Yt extends Promise {
  then(t, n) {
    return Je(super.then(t, n));
  }
}
function g(e) {
  if (!ge) return Promise.reject(new Z("Invalid_request"));
  const t = e(ge).catch((n) => {
    throw typeof n == "string" && Lt.has(n) ? new Z(n) : n;
  });
  return Je(t);
}
function Kt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new Z("Unsupported")) : Fe ? e === void 0 ? Promise.resolve() : Promise.reject(new Z("Unsupported")) : new Yt(
    (t, n) => Xe.push({ callback: e, resolve: t, reject: n })
  );
}
const Zt = 32, Qt = 8192, Jt = 2048;
let fe = 0;
function en(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(k(e));
  } catch (t) {
    if (t instanceof Z) return `<${t.code}>`;
    throw t;
  }
}
function tn(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const a = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + a > t) break;
    r += i, n += a;
  }
  return r;
}
function re(e, t) {
  if (_e.length >= Zt) {
    fe++;
    return;
  }
  const n = tn(
    t.map(en).join(" "),
    Jt
  ), r = L(n);
  if (Ye + r > Qt) {
    fe++;
    return;
  }
  Ye += r, _e.push({ level: e, text: n });
}
function ht(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = k({ query: e, inputs: t });
  return g(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function nn(e) {
  const t = k(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return g((n) => n.querySimple(t));
}
const et = /* @__PURE__ */ new Map(), ze = /* @__PURE__ */ new Map(), Be = /* @__PURE__ */ new Map();
function rn(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function on(e) {
  return g(
    (t) => t.allocateCallback(
      (n, r) => Pe(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function sn(e, t, n) {
  const r = rn(e);
  n.set(r, t);
  let i = ze.get(r);
  return i || (i = on((s) => {
    const a = et.get(r);
    if (a) return a(s);
  }), ze.set(r, i)), i;
}
function xt(e) {
  et.delete(e);
  const t = ze.get(e);
  return t ? (ze.delete(e), t) : null;
}
function jt(e) {
  e.length !== 0 && Promise.all(e).then((t) => g((n) => n.releaseCallbacks(t))).catch(
    (t) => re("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function an(e, t) {
  const n = Be.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = xt(i);
      s && r.push(s);
    }
  jt(r);
}
function cn(e, t) {
  const n = [];
  for (const r of [...Be.get(e) ?? []])
    if (!t.has(r)) {
      const i = xt(r);
      i && n.push(i);
    }
  for (const [r, i] of t) et.set(r, i);
  t.size === 0 ? Be.delete(e) : Be.set(e, new Set(t.keys())), jt(n);
}
async function Re(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Ie.has(e))
    return await Re(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await sn(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return L(e) > 65536 && o("Resource_limit"), e;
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
    for (const a of Object.keys(e)) {
      L(a) > 128 && o("Resource_limit");
      const b = e[a];
      b !== void 0 && (s[a] = await Re(b, t + 1, [...n, a], r));
    }
    return s;
  }
  o("Invalid_request");
}
const tt = /* @__PURE__ */ new Map();
let Ke = !1, Ze = !1, Qe = !1;
function St() {
  if (tt.size !== 0) {
    if (!ge) {
      Qe = !0;
      return;
    }
    Ze = !0, !Ke && (Ke = !0, Je(Promise.resolve().then(ln)));
  }
}
async function nt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Re(await t(), 0, [e], n);
    await g((i) => i.setUiTree(e, r)), cn(e, n);
  } catch (r) {
    throw an(e, n), r;
  }
}
async function ln() {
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
const Ie = /* @__PURE__ */ new WeakSet();
function un(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, St());
    }
  };
  return Ie.add(n), n;
}
function Ve(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), L(e) > 64 && o("Resource_limit"), e;
}
function E(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function A(e, t) {
  return Object.freeze({ type: e, ...t });
}
const h = G({
  text(e) {
    return typeof e == "string" ? A("text", { content: e }) : (E(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), A("text", e));
  },
  button(e) {
    return E(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), A("button", e);
  },
  input(e) {
    return E(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), A("text-input", e);
  },
  checkbox(e) {
    return E(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), A("checkbox", e);
  },
  link(e) {
    return E(e, ["label", "url"]), A("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? A("column", { children: e }) : (E(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), A("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? A("row", { children: e }) : (E(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Ie.has(e.flexWrap) && o("Invalid_request"), A("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return A("grid", { columns: 1, children: e });
    E(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Ie.has(n)) && o("Invalid_request"), A("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return E(e, ["diameter", "fill", "stroke", "strokeWidth"]), A("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return E(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), A("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? A("overlay", { children: e }) : (E(e, ["alignment", "children"]), A("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return E(e, ["alignment", "child"]), A("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return E(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), A("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Ie.has(t)) && o("Invalid_request"), A("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return A("divider", {});
  },
  spacer(e) {
    return A("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return A("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? A("canvas", { children: e }) : (E(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), A("canvas", {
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
    return E(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), A("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return E(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), A("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return E(e, ["tex", "display", "color", "fontSize"]), A("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? A("rich-text", { runs: e }) : (E(e, ["runs"]), A("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return E(e, ["key", "group", "child"]), A("drop-target", e);
  },
  dragSource(e) {
    E(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return A("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return E(e, ["uuid", "editable"]), A("block", e);
  }
});
function Ce(e, t, n) {
  if (!ye) return Promise.reject(new Z("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = k(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), g(
    (s) => s.registerChrome(
      k(i),
      (a, b) => Pe(a, async () => (await n(b), []))
    )
  );
}
function pt(e) {
  const t = k(e);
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
const we = {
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
  return typeof t != "function" && o("Invalid_request"), we[e].push(t), bt[e] ? Promise.resolve() : g(
    (n) => n.subscribeEvent(
      e,
      (r, i) => Pe(r, async () => {
        const s = k(i);
        for (const a of we[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      bt[e] = !0;
    },
    (n) => {
      const r = we[e].indexOf(t);
      throw r >= 0 && we[e].splice(r, 1), n;
    }
  );
}
const fn = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], dn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function mt(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const b of Object.keys(n))
    ["url", "method", "headers", "body"].includes(b) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), L(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  fn.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const b = Object.entries(n.headers);
    b.length > 32 && o("Resource_limit");
    const P = /* @__PURE__ */ new Set();
    for (const [q, w] of b) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(q) || L(q) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), L(w) > 2048 && o("Resource_limit");
      const M = q.toLowerCase();
      (dn.has(M) || P.has(M)) && o("Invalid_request"), P.add(M), s[q] = w;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), L(n.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (a.body = n.body), k(a);
}
function gn(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), G({
    status: n.status,
    headers: Pt(n.headers),
    body: n.body
  });
}
const Ae = /* @__PURE__ */ new Map();
let be = null;
function yn(e) {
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
async function hn(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = Ae.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Pt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Ae.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Ae.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function pn() {
  if (!be) {
    const e = ne(
      "network",
      (t) => hn(t)
    );
    be = e, e.catch(() => {
      be === e && (be = null);
    });
  }
  return be;
}
function bn(e, t) {
  const n = k(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (L(n.key) > 64 || L(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function We(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = bn(e, t), i = r.key;
  await g((s) => s.registerSurface(r)), n !== void 0 && (await nt(i, n), tt.set(i, n));
}
function T(e, ...t) {
  const n = k([e, ...t]);
  return g((r) => r.graphSchema(n));
}
const Oe = /* @__PURE__ */ new Set();
function vt(e) {
  typeof e != "function" && o("Invalid_request"), (!pe?.grantedCapabilities.includes("graph_read") || !pe.grantedCapabilities.includes("db_query")) && o("Permission_denied"), we.db.length || ne("db", async (n) => {
    for (const r of [...Oe])
      Oe.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Oe.add(t), () => {
    Oe.delete(t);
  };
}
const S = G({
  ready: Kt,
  get baseInfo() {
    return pe || o("Invalid_request"), pe;
  },
  Editor: G({
    getAllTags: () => T("getAllTags"),
    getAllProperties: () => T("getAllProperties"),
    getTagsByName: (e) => T("getTagsByName", e),
    getTag: (e) => T("getTag", v(e)),
    getTagObjects: (e) => T("getTagObjects", v(e)),
    getProperty: (e) => T("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return T("createTag", e, r);
      const i = k(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), ve(s.name);
      return T("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return T("upsertProperty", e, t, n);
    },
    removeProperty: (e) => T("removeProperty", e),
    addBlockTag(e, t) {
      return T("addBlockTag", v(e), v(t));
    },
    removeBlockTag(e, t) {
      return T("removeBlockTag", v(e), v(t));
    },
    addTagProperty(e, t) {
      return T("addTagProperty", v(e), v(t));
    },
    removeTagProperty(e, t) {
      return T("removeTagProperty", v(e), v(t));
    },
    addTagExtends(e, t) {
      return T("addTagExtends", v(e), v(t));
    },
    removeTagExtends(e, t) {
      return T("removeTagExtends", v(e), v(t));
    },
    setPropertyNodeTags(e, t) {
      return T("setPropertyNodeTags", v(e), t);
    },
    addPropertyValueChoices(e, t) {
      return T("addPropertyValueChoices", v(e), t.map(v));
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
      const r = v(e), i = Gt(t), s = Wt(n);
      return g((a) => a.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = v(e), i = te(t), s = yt(n);
      return g(
        (a) => a.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = v(e), i = te(t), s = yt(n);
      return g(
        (a) => a.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = v(e), r = ke(t, !0);
      return g((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = v(e), r = ke(t);
      return g((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = v(e), i = te(t), s = k(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...b } = s, P = ke(a), q = Le(b);
      return g(
        (w) => w.createBlockWithProperties(r, i, q, P)
      );
    },
    getCurrentPageBlocksTree() {
      return g((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return g((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = v(e), r = Vt(t);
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
      const r = v(e), i = v(t), s = k(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, b]) => !["before", "children"].includes(a) || typeof b != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), g((a) => a.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = te(e), i = k(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = k(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), Le({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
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
      return g((a) => a.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = v(e), i = te(t), s = k(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const b of Object.keys(s))
        b === "schema" && o("Unsupported"), b !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [b, P] of Object.entries(a))
        ve(b), P !== null && !["string", "number", "boolean"].includes(typeof P) && o("Unsupported");
      return g(
        (b) => b.updateBlock(
          r,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = v(e), s = ve(t), a = k(n);
      if (a === null && o("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const b = k(r ?? {});
        for (const [P, q] of Object.entries(b))
          (!["reset", "entityId"].includes(P) || typeof q != "boolean") && o("Invalid_request");
        return T(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          b.reset ?? !1,
          b.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), Ft(r, ["reset", "entityId"], !0), g((b) => b.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const n = v(e), r = ve(t);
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
  DB: G({
    onChanged: vt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), vt(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: ht,
    datascriptQuery: ht,
    querySimple: nn
  }),
  state: un,
  ui: h,
  useSettingsSchema(e) {
    if (!ye) return Promise.reject(new Z("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = k(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return g((n) => n.useSettingsSchema(t));
  },
  Settings: G({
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
      const n = k(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), g((r) => r.updateSetting(e, n));
    }
  }),
  Network: G({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = mt(e);
      return gn(await g((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = mt(e), r = yn(t);
      await pn();
      const i = k(await g((a) => a.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return Ae.set(s, r), G({
        streamId: s,
        async cancel() {
          Ae.delete(s), await g((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: G({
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
      const i = await g((a) => a.showToast(e, r)), s = k(i);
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
  App: G({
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
      const e = k(await g((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: G({
    registerEditorCommand(e, t) {
      if (!ye) return Promise.reject(new Z("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = k(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (L(n.key) > 64 || L(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return g(
        (i) => i.registerEditorCommand(
          r,
          (s) => Pe(s, async () => {
            const a = await t();
            return k(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: S });
Object.defineProperty(globalThis, "console", {
  value: G({
    log: (...e) => re("info", e),
    info: (...e) => re("info", e),
    warn: (...e) => re("warn", e),
    error: (...e) => re("error", e),
    debug: (...e) => re("debug", e)
  })
});
async function Ct() {
  for (; ; ) {
    for (; he.size; ) await Promise.allSettled([...he]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), he.size) {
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
    return Qe && (Qe = !1, St()), await Ct(), n;
  } finally {
    try {
      for (; _e.length; ) {
        const n = _e.shift();
        await g((r) => r.log(n.level, n.text));
      }
      if (fe) {
        const n = fe;
        fe = 0, await g(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      _e.length = 0, Ye = 0, fe = 0, ge = null;
    }
  }
}
async function Sn(e) {
  if (ye && o("Invalid_request"), Fe) return [];
  ye = !0;
  try {
    return await Pe(e, async () => {
      pe = Xt(await g((n) => n.getPluginInfo())), Fe = !0;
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
    ye = !1;
  }
}
const de = 96, qe = 180, mn = 24, vn = 80, wn = 240, wt = 80, kn = 1120, _n = 680, le = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, In = "#33415566", Ee = "#7dd3fc", An = "#22d3ee", kt = "#c4b5fd", _t = "#fbbf24", It = "#f472b6", Te = "#e2e8f0", me = "#94a3b8", At = "#020617", Me = "#0f172acc", Ge = "#33415580";
function ue(e) {
  return typeof e == "string" ? e : "";
}
function qt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function qn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Pn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Ue(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function xn(e, t, n, r) {
  const i = e.length, s = Pn(qn(e.join("|"))), a = /* @__PURE__ */ new Map();
  e.forEach((_, V) => a.set(_, V));
  const b = [...e].sort((_, V) => (t[V] ?? 0) - (t[_] ?? 0) || _.localeCompare(V)), P = r && a.has(r) ? r : "", q = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), w = b.filter((_) => _ !== P).slice(0, q), M = new Set(w), O = /* @__PURE__ */ new Map();
  w.forEach((_, V) => {
    O.set(_, Math.PI * 2 * V / Math.max(1, w.length) - Math.PI / 2);
  });
  const C = /* @__PURE__ */ new Map();
  for (const _ of n)
    C.has(_.source) || C.set(_.source, []), C.has(_.target) || C.set(_.target, []), C.get(_.source).push(_.target), C.get(_.target).push(_.source);
  const F = 150 + Math.sqrt(i) * 10, oe = 285 + Math.sqrt(i) * 15;
  return e.map((_, V) => {
    let D = 0, Q = 0;
    if (_ !== P)
      if (M.has(_)) {
        const X = O.get(_) ?? 0;
        D = Math.cos(X) * F, Q = Math.sin(X) * F;
      } else {
        const X = C.get(_) ?? [];
        let m = "", I = -1;
        for (const ie of X) {
          const je = t[ie] ?? 0;
          O.has(ie) && je > I && (m = ie, I = je);
        }
        const z = m ? O.get(m) ?? 0 : Math.PI * 2 * (V * 0.61803398875 % 1), N = (s() - 0.5) * (m ? 0.42 : 0.18), K = (s() - 0.5) * 72, De = Math.min(46, Math.sqrt(Math.max(0, t[_] ?? 0)) * 9), xe = oe + K - De, J = z + N;
        D = Math.cos(J) * xe, Q = Math.sin(J) * xe;
      }
    return {
      id: _,
      title: _,
      degree: t[_] ?? 0,
      x: D,
      y: Q,
      radius: 5 + Math.min(10, Math.sqrt(t[_] ?? 0) * 2.2)
    };
  });
}
function jn(e, t, n, r, i, s, a, b = 0) {
  const P = {}, q = {}, w = /* @__PURE__ */ new Map();
  for (const [m, I, z, N] of e) {
    if (!I || !N || I === N) continue;
    P[I] = m || I, P[N] = z || N;
    const K = Ue(I, N);
    w.has(K) || (w.set(K, { id: K, source: I, target: N }), q[I] = (q[I] ?? 0) + 1, q[N] = (q[N] ?? 0) + 1);
  }
  if (t && !P[t] && (P[t] = n, q[t] = q[t] ?? 0), a)
    for (const [m, I] of a) q[m] = I;
  const M = [...w.values()], O = /* @__PURE__ */ new Map();
  for (const m of M)
    O.has(m.source) || O.set(m.source, []), O.has(m.target) || O.set(m.target, []), O.get(m.source).push(m.target), O.get(m.target).push(m.source);
  let C = /* @__PURE__ */ new Set();
  if (r === "local") {
    C.add(t);
    let m = [t];
    for (let I = 0; I < i; I += 1) {
      const z = [];
      for (const N of m)
        for (const K of O.get(N) ?? [])
          C.has(K) || (C.add(K), z.push(K));
      m = z;
    }
  } else
    for (const m of Object.keys(P)) C.add(m);
  const F = s.trim().toLowerCase();
  if (F) {
    const m = /* @__PURE__ */ new Set();
    for (const I of C)
      if ((P[I] ?? "").toLowerCase().includes(F)) {
        m.add(I);
        for (const z of O.get(I) ?? []) m.add(z);
      }
    C = m;
  }
  const oe = C.size;
  let _ = [...C];
  _.length > de && (_.sort((m, I) => m === t ? -1 : I === t ? 1 : (q[I] ?? 0) - (q[m] ?? 0) || (P[m] ?? "").localeCompare(P[I] ?? "")), _ = _.slice(0, de));
  const V = new Set(_);
  let D = M.filter((m) => V.has(m.source) && V.has(m.target));
  const Q = D.length;
  if (D.length > qe) {
    const m = /* @__PURE__ */ new Map();
    D.forEach((I, z) => {
      m.set(I.id, (q[I.source] ?? 0) + (q[I.target] ?? 0) - z * 1e-4);
    }), D.sort((I, z) => (m.get(z.id) ?? 0) - (m.get(I.id) ?? 0)), D = D.slice(0, qe);
  }
  const X = xn(_, q, D, t);
  for (const m of X) m.title = P[m.id] ?? m.id;
  return {
    nodes: X,
    edges: D,
    centerId: t,
    totalNodes: Math.max(oe, b),
    totalEdges: Q,
    truncated: oe > X.length || Q > D.length,
    mode: r,
    depth: i,
    query: s
  };
}
S.ready(async () => {
  const e = S.state(null), t = S.state(!1), n = S.state(""), r = S.state("local"), i = S.state(1), s = S.state(""), a = S.state(null), b = S.state(null), P = S.state(1), q = S.state(0), w = { offsetX: 180, offsetY: 80, scale: 1 }, M = { width: kn, height: _n };
  let O = null, C = null;
  async function F() {
    try {
      const c = (await S.App.getHostInfo())?.viewport;
      typeof c?.width == "number" && c.width > 0 && (M.width = c.width), typeof c?.height == "number" && c.height > 0 && (M.height = c.height);
    } catch {
    }
  }
  function oe(l, c = "") {
    return `[:find (sample ${l} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?sp :block/uuid ?su]
      [?tp :block/uuid ?tu]
      [?tp :block/name ?tn]
      ${c}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function _(l) {
    let c = "";
    for (const f of l)
      f === "\\" || f === '"' ? c += `\\${f}` : f === `
` ? c += "\\n" : f === "\r" ? c += "\\r" : f === "	" ? c += "\\t" : c += f;
    return `"${c}"`;
  }
  function V(l) {
    const c = l.trim().toLowerCase();
    if (!c) return "";
    const f = _(c);
    return `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        [(clojure.string/includes? ?slow ${f})]
        [(clojure.string/includes? ?tlow ${f})])`;
  }
  const D = 160;
  function Q(l, c, f) {
    const u = [...new Set(l.filter(($) => le.test($)))];
    if (!u.length) return null;
    const d = u.map(($) => `#uuid "${$}"`).join(" "), y = c === "both" ? `[(contains? ?ids ?su)]
        [(contains? ?ids ?tu)]` : `(or-join [?su ?tu ?ids]
        [(contains? ?ids ?su)]
        [(contains? ?ids ?tu)])`, x = f ? `[(tuple #uuid "${f[0]}" #uuid "${f[1]}") ?floor]
        [(> ?edge ?floor)]` : "";
    return `[:find (min ${D} ?edge)
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?sp :block/uuid ?su]
      [?tp :block/uuid ?tu]
      [?tp :block/name ?tn]
      [(ground #{${d}}) ?ids]
      ${y}
      ${x}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function X(l, c) {
    if (Array.isArray(l)) {
      if (l.length === 2 && typeof l[0] == "string" && typeof l[1] == "string" && le.test(l[0]) && le.test(l[1])) {
        c.push([l[0], l[1]]);
        return;
      }
      for (const f of l) X(f, c);
    }
  }
  function m(l) {
    const c = [];
    X(l, c);
    const f = /* @__PURE__ */ new Set(), u = [];
    for (const [d, y] of c) {
      if (d === y) continue;
      const x = Ue(d, y);
      f.has(x) || (f.add(x), u.push([d, y]));
    }
    return u;
  }
  async function I(l) {
    return m(await S.DB.q(l));
  }
  async function z(l, c) {
    let f = [], u;
    for (; ; ) {
      const d = Q(l, c, u);
      if (!d) return f;
      const y = [];
      if (X(await S.DB.q(d), y), !y.length) return f;
      if (u = y[y.length - 1], f = N(f, y), y.length < D || f.length >= qe) return f.slice(0, qe);
    }
  }
  function N(...l) {
    const c = /* @__PURE__ */ new Set(), f = [];
    for (const u of l)
      for (const d of u) {
        const y = Ue(d[0], d[1]);
        c.has(y) || (c.add(y), f.push(d));
      }
    return f;
  }
  function K(l) {
    const c = [...new Set(l.filter((u) => le.test(u)))];
    return c.length ? `[:find ?title ?uuid
      :where
      [?page :block/title ?title]
      [?page :block/uuid ?uuid]
      [(ground #{${c.map((u) => `#uuid "${u}"`).join(" ")}}) ?ids]
      [(contains? ?ids ?uuid)]]` : null;
  }
  function De(l) {
    return (Array.isArray(l) ? l : []).filter(
      (c) => Array.isArray(c) && c.length >= 2 && typeof c[0] == "string" && typeof c[1] == "string"
    );
  }
  async function xe(l) {
    const c = /* @__PURE__ */ new Map(), f = [...new Set(l.filter((u) => le.test(u)))];
    for (let u = 0; u < f.length; u += wt) {
      const d = K(f.slice(u, u + wt));
      if (d)
        for (const [y, x] of De(await S.DB.q(d))) c.set(x, y || x);
    }
    return c;
  }
  async function J(l, c = []) {
    const f = new Set(c);
    for (const [d, y] of l)
      f.add(d), f.add(y);
    const u = await xe([...f]);
    return l.map(([d, y]) => [
      u.get(d) || d,
      d,
      u.get(y) || y,
      y
    ]);
  }
  function ie(...l) {
    const c = /* @__PURE__ */ new Set(), f = [];
    for (const u of l)
      for (const d of u) {
        const y = Ue(d[1], d[3]);
        c.has(y) || (c.add(y), f.push(d));
      }
    return f;
  }
  function je(l, c) {
    const f = /* @__PURE__ */ new Map();
    for (const u of l)
      u[1] === c && u[3] !== c ? f.set(u[3], u[2] || u[3]) : u[3] === c && u[1] !== c && f.set(u[1], u[0] || u[1]);
    return [...f.entries()].map(([u, d]) => ({ id: u, title: d })).sort((u, d) => u.title.localeCompare(d.title) || u.id.localeCompare(d.id));
  }
  function Ot(l, c, f) {
    const u = /* @__PURE__ */ new Map();
    for (const d of l)
      u.set(d[1], (u.get(d[1]) ?? 0) + 1), u.set(d[3], (u.get(d[3]) ?? 0) + 1);
    return [...u.keys()].sort((d, y) => d === c ? -1 : y === c ? 1 : (u.get(y) ?? 0) - (u.get(d) ?? 0) || (f.get(d) ?? d).localeCompare(f.get(y) ?? y) || d.localeCompare(y));
  }
  async function Et(l, c) {
    const f = await z([l], "either"), u = await J(f, [l]);
    if (!u.length) return u;
    const d = je(u, l), y = [l, ...d.slice(0, de - 1).map((H) => H.id)], x = await J(await z(y, "both"));
    if (c === 1) return ie(u, x);
    const $ = [l, ...d.slice(0, vn).map((H) => H.id)], j = await J(await z($, "either")), B = /* @__PURE__ */ new Map();
    for (const H of j)
      B.set(H[1], H[0] || H[1]), B.set(H[3], H[2] || H[3]);
    const Y = Ot(j, l, B).slice(0, de), W = await J(await z(Y, "both"));
    return ie(u, j, W);
  }
  async function Tt(l, c) {
    let f = [];
    for (let j = 0; j < 2; j += 1)
      f = N(f, await I(oe(wn, V(c))));
    const u = /* @__PURE__ */ new Map();
    for (const [j, B] of f)
      u.set(j, (u.get(j) ?? 0) + 1), u.set(B, (u.get(B) ?? 0) + 1);
    const d = [...u.entries()].sort((j, B) => B[1] - j[1] || j[0].localeCompare(B[0])).slice(0, de).map(([j]) => j);
    l && le.test(l) && !d.includes(l) && (d.length >= de ? d[d.length - 1] = l : d.push(l));
    const y = new Set(d), x = f.filter(([j, B]) => y.has(j) || y.has(B)).slice(0, qe);
    return { rows: await J(x, d), degrees: u, scannedNodes: u.size };
  }
  async function se() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let l = await S.Editor.getCurrentPage();
        const c = l?.page?.id;
        c != null && (l = await S.Editor.getPage(c));
        const f = ue(l?.uuid) || ue(l?.name) || ue(l?.title), u = ue(l?.title) || ue(l?.originalName) || ue(l?.name) || "Current page", d = r.value === "global" ? await Tt(f, s.value) : null, y = d ? d.rows : await Et(f, i.value), x = f || y[0]?.[1] || "";
        e.value = jn(y, x, u, r.value, i.value, s.value, d?.degrees, d?.scannedNodes ?? 0), b.value = x || null, await F(), rt(!1);
      } catch (l) {
        n.value = l instanceof Error ? l.message : String(l);
      } finally {
        t.value = !1;
      }
    }
  }
  function rt(l = !0) {
    const c = e.value;
    if (!c || c.nodes.length === 0) return;
    let f = 1 / 0, u = -1 / 0, d = 1 / 0, y = -1 / 0;
    for (const B of c.nodes)
      f = Math.min(f, B.x), u = Math.max(u, B.x), d = Math.min(d, B.y), y = Math.max(y, B.y);
    const x = Math.max(120, u - f + 260), $ = Math.max(120, y - d + 200), j = Math.max(0.25, Math.min(1.8, Math.min(M.width / x, M.height / $)));
    w.scale = j, w.offsetX = 70 + (M.width - x * j) / 2 - f * j, w.offsetY = 70 + (M.height - $ * j) / 2 - d * j, P.value = w.scale >= 1.15 ? 2 : w.scale >= 0.7 ? 1 : 0, l && (q.value += 1);
  }
  function Mt(l, c) {
    const f = e.value;
    if (!f) return null;
    let u = null, d = 1 / 0;
    for (const y of f.nodes) {
      const x = Math.hypot(y.x - l, y.y - c), $ = Math.max(12, y.radius + 5);
      x <= $ && x < d && (u = y, d = x);
    }
    return u;
  }
  function Bt(l) {
    const c = l;
    if (!c || typeof c.x != "number" || typeof c.y != "number") return;
    const f = Mt(c.x, c.y);
    if (c.type === "down") {
      O = { x: c.x, y: c.y, id: f?.id ?? null };
      return;
    }
    if (c.type === "move") {
      const u = f?.id ?? null;
      a.value !== u && (a.value = u);
      return;
    }
    if (c.type === "up" && O) {
      const u = Math.hypot(c.x - O.x, c.y - O.y), d = f?.id ?? null, y = O.id;
      if (O = null, u < 7 && d && d === y) {
        b.value = d;
        const x = Date.now();
        C?.id === d && x - C.at < 450 ? (C = null, S.UI.setPopupVisible("main", !1).then(
          () => S.App.navigate({ kind: "page", uuid: d })
        )) : C = { id: d, at: x };
      }
    }
  }
  function Rt(l) {
    const c = l;
    if (!c || typeof c.deltaY != "number") return;
    const f = w.scale, u = Math.min(3.2, Math.max(0.25, f * Math.exp(c.deltaY * 15e-4)));
    if (Math.abs(u - f) < 1e-4) return;
    const d = typeof c.x == "number" ? c.x : 0, y = typeof c.y == "number" ? c.y : 0, x = w.offsetX + d * f, $ = w.offsetY + y * f;
    w.scale = u, w.offsetX = x - d * u, w.offsetY = $ - y * u;
    const j = u >= 1.15 ? 2 : u >= 0.7 ? 1 : 0;
    P.value !== j ? P.value = j : q.value += 1;
  }
  await S.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    q.value;
    const l = e.value, c = [], f = /* @__PURE__ */ new Map();
    if (l) {
      for (const p of l.edges)
        f.has(p.source) || f.set(p.source, /* @__PURE__ */ new Set()), f.has(p.target) || f.set(p.target, /* @__PURE__ */ new Set()), f.get(p.source).add(p.target), f.get(p.target).add(p.source);
      const Y = new Map(l.nodes.map((p) => [p.id, p])), W = [], H = [];
      let ot = 0;
      const it = (p, R, U, ae) => {
        p.length && (c.push(h.path({
          key: `${ae}-batch-${ot}`,
          x: 0,
          y: 0,
          commands: [...p],
          stroke: R,
          strokeWidth: U
        })), p.length = 0, ot += 1);
      }, st = () => it(W, In, 1, "edge"), at = () => it(H, Ee, 2, "active-edge"), ee = a.value, ct = ee ? f.get(ee) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Ut = new Set([...l.nodes].sort((p, R) => R.degree - p.degree || p.title.localeCompare(R.title)).slice(0, P.value >= 2 ? 18 : 10).map((p) => p.id));
      for (const p of l.edges) {
        const R = Y.get(p.source), U = Y.get(p.target);
        if (!R || !U) continue;
        ee !== null && (p.source === ee || p.target === ee) ? (H.push(
          { type: "move", x: R.x, y: R.y },
          { type: "line", x: U.x, y: U.y }
        ), H.length >= 240 && at()) : (W.push(
          { type: "move", x: R.x, y: R.y },
          { type: "line", x: U.x, y: U.y }
        ), W.length >= 240 && st());
      }
      st(), at();
      const zt = ct.size <= mn;
      for (const p of l.nodes) {
        const R = p.id === l.centerId, U = p.id === ee || p.id === b.value, ae = ee !== null && ct.has(p.id), lt = ee !== null && !U && !ae, Ne = Ut.has(p.id), Dt = R || U || ae && zt || Ne, He = R ? _t : U ? Ee : ae ? kt : Ne ? It : An, $t = lt ? "#64748b" : Te, Se = Math.max(3, Math.round(p.radius * 2));
        if (R || U || Ne) {
          const ce = Se + (U ? 12 : 8);
          c.push(h.positioned({
            key: `halo-${p.id}`,
            x: p.x - ce / 2,
            y: p.y - ce / 2,
            child: h.circle({ diameter: ce, fill: `${He}22`, stroke: `${He}44`, strokeWidth: 1 })
          }));
        }
        if (c.push(h.positioned({
          key: `node-${p.id}`,
          x: p.x - Se / 2,
          y: p.y - Se / 2,
          child: h.circle({
            diameter: Se,
            fill: lt ? "#475569" : He,
            stroke: U ? "#f8fafc" : "#020617",
            strokeWidth: U ? 2 : 1
          })
        })), Dt) {
          const ce = qt(p.title, 24), ut = Math.max(34, Array.from(ce).length * 7 + 14), ft = l.nodes.find((Ht) => Ht.id === l.centerId), Nt = ft ? p.x > ft.x : !1;
          c.push(h.positioned({
            key: `label-${p.id}`,
            x: R ? p.x - ut / 2 : Nt ? p.x - p.radius - 10 - ut : p.x + p.radius + 10,
            y: R ? p.y + p.radius + 10 : p.y - 11,
            child: h.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: U ? "#0f172af2" : "#020617cc",
              borderColor: U ? `${Ee}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [h.text({ content: ce, size: R ? 13 : 11, weight: R || U ? 700 : 500, color: $t, lineHeight: 15 })])
          }));
        }
      }
    }
    const u = l?.nodes.find((Y) => Y.id === b.value) ?? null, d = u ? f.get(u.id)?.size ?? 0 : 0, y = n.value || (l ? `${l.nodes.length} shown · ${l.edges.length} links · ${l.totalNodes} connected pages scanned${l.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), x = h.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Me,
      borderColor: Ge,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      h.row({ gap: 8, cross: "center" }, [
        h.column({ gap: 2, shrink: 1 }, [
          h.text({ content: "Graph View", size: 17, weight: 700, color: Te, lineHeight: 21 }),
          h.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: me, lineHeight: 14 })
        ]),
        h.button({
          label: r.value === "local" ? "Local" : "Global",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", se();
          }
        })
      ]),
      h.row({ gap: 6, cross: "center" }, [
        h.input({
          value: s.value,
          placeholder: "Filter visible titles…",
          onChange: (Y) => {
            s.value = String(Y?.value ?? "");
          },
          onSubmit: () => void se()
        }),
        h.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void se() })
      ]),
      h.text({ content: y, size: 11, color: n.value ? "#fca5a5" : me, lineHeight: 15 })
    ]), $ = h.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Me,
      borderColor: Ge,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: !0
    }, [
      ...r.value === "local" ? [h.button({
        label: `Depth ${i.value}`,
        variant: "outline",
        onPress: () => {
          i.value = i.value === 1 ? 2 : 1, se();
        }
      })] : [],
      h.button({ label: "Fit", variant: "outline", onPress: () => void F().then(() => rt()) }),
      h.button({ label: "Close", variant: "ghost", onPress: () => void S.UI.setPopupVisible("main", !1) })
    ]), j = (Y, W) => h.row({ gap: 7, cross: "center" }, [
      h.circle({ diameter: 8, fill: Y }),
      h.text({ content: W, size: 11, color: me, lineHeight: 14 })
    ]), B = u ? h.column({
      gap: 8,
      padding: 12,
      width: 292,
      background: Me,
      borderColor: `${Ee}66`,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      h.column({ gap: 3 }, [
        h.text({ content: qt(u.title, 38), size: 15, weight: 700, color: Te, lineHeight: 19 }),
        h.text({ content: `${u.degree} references · ${d} visible neighbors`, size: 11, color: me, lineHeight: 14 })
      ]),
      h.row({ gap: 6, flexWrap: !0 }, [
        h.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void S.UI.setPopupVisible("main", !1).then(
            () => S.App.navigate({ kind: "page", uuid: u.id })
          )
        }),
        h.button({ label: "Clear", variant: "outline", onPress: () => {
          b.value = null;
        } })
      ]),
      h.text({ content: "Click another entity to inspect it. Double-click opens it directly.", size: 10, color: "#64748b", lineHeight: 13 })
    ]) : h.column({
      gap: 7,
      padding: 11,
      background: "#02061799",
      borderColor: "#33415544",
      borderWidth: 1,
      cornerRadius: 12
    }, [
      j(_t, "Current page"),
      j(It, "Highly connected hub"),
      j(kt, "Neighbor of focus"),
      h.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !l || l.nodes.length === 0 ? h.overlay([
      h.column({ background: At, heightViewport: 1 }, []),
      h.align({ alignment: "top-leading", child: h.column({ padding: 16 }, [x]) }),
      h.align({ alignment: "top-trailing", child: h.column({ padding: 16 }, [$]) }),
      h.align({ alignment: "center", child: h.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Me, borderColor: Ge, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        h.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: Te, align: "center" }),
        h.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : me, align: "center", lineHeight: 16 })
      ]) })
    ]) : h.overlay([
      h.canvas({
        children: c,
        background: At,
        offsetX: w.offsetX,
        offsetY: w.offsetY,
        scale: w.scale,
        panEnabled: !0,
        onPointer: Bt,
        onWheel: Rt,
        onViewport: (Y) => {
          const W = Y;
          !W || typeof W.offsetX != "number" || (w.offsetX = W.offsetX, w.offsetY = W.offsetY ?? w.offsetY, w.scale = W.scale ?? w.scale);
        }
      }),
      h.align({ alignment: "top-leading", child: h.column({ padding: 16 }, [x]) }),
      h.align({ alignment: "top-trailing", child: h.column({ padding: 16 }, [$]) }),
      h.align({ alignment: "bottom-leading", child: h.column({ padding: 16 }, [B]) })
    ]);
  });
  async function $e() {
    await S.UI.setPopupVisible("main", !0), await se();
  }
  await S.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    $e
  ), await S.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    $e
  ), await S.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    $e
  ), S.App.onGraphChanged(() => {
    e.value && se();
  });
});
export {
  Sn as run
};
