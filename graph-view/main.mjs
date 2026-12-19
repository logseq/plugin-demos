const gt = [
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
  function i(l) {
    const b = L(l);
    return n += b, (b > 32768 || n > 65536) && o("Resource_limit"), l;
  }
  function s(l, b) {
    if ((++t > 4096 || b > 16 || (n += 16) > 65536) && o("Resource_limit"), l === null) return null;
    if (typeof l == "boolean") return l;
    if (typeof l == "string") return i(l);
    if (typeof l == "number")
      return Number.isFinite(l) || o("Invalid_request"), l;
    (typeof l != "object" || r.has(l)) && o("Invalid_request");
    const P = Array.isArray(l), q = Object.getPrototypeOf(l);
    (P ? q !== Array.prototype : q !== Object.prototype && q !== null) && o("Invalid_request"), r.add(l);
    try {
      const w = Object.getOwnPropertyDescriptors(l);
      if (Reflect.ownKeys(w).some((O) => typeof O != "string") && o("Invalid_request"), P)
        return l.length > 4096 && o("Resource_limit"), Object.keys(w).length !== l.length + 1 && o("Invalid_request"), Array.from({ length: l.length }, (O, C) => {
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
      r.delete(l);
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
function yt(e) {
  if (e === void 0) return !1;
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function Gt(e) {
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
function xt(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function He(e) {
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
function Ft(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Xt(e) {
  const t = k(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const b of Object.keys(s))
      (b === "uuid" || b === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(b) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const l = ke(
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
  const t = k(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), ke("properties" in t ? t.properties : {});
}
function ve(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), L(e) > 64 && o("Resource_limit"), e;
}
function te(e) {
  return typeof e != "string" && o("Invalid_request"), k(e);
}
function Yt(e, t, n = !1) {
  if (e === void 0) return;
  const r = k(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function Kt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > gt.length || t.some((n) => !gt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), G({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let de = null, he = null, Ge = !1, ge = !1;
const ye = /* @__PURE__ */ new Set(), Fe = [], _e = [];
let Xe = 0;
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
  if (!de) return Promise.reject(new Z("Invalid_request"));
  const t = e(de).catch((n) => {
    throw typeof n == "string" && Wt.has(n) ? new Z(n) : n;
  });
  return Je(t);
}
function Qt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new Z("Unsupported")) : Ge ? e === void 0 ? Promise.resolve() : Promise.reject(new Z("Unsupported")) : new Zt(
    (t, n) => Fe.push({ callback: e, resolve: t, reject: n })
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
    return JSON.stringify(k(e));
  } catch (t) {
    if (t instanceof Z) return `<${t.code}>`;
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
  if (_e.length >= Jt) {
    ue++;
    return;
  }
  const n = rn(
    t.map(nn).join(" "),
    tn
  ), r = L(n);
  if (Xe + r > en) {
    ue++;
    return;
  }
  Xe += r, _e.push({ level: e, text: n });
}
function pt(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = k({ query: e, inputs: t });
  return g(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function on(e) {
  const t = k(e);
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
      (n, r) => qe(n, async () => (await e(r ?? null), []))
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
function jt(e) {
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
      const s = jt(i);
      s && r.push(s);
    }
  St(r);
}
function un(e, t) {
  const n = [];
  for (const r of [...Be.get(e) ?? []])
    if (!t.has(r)) {
      const i = jt(r);
      i && n.push(i);
    }
  for (const [r, i] of t) et.set(r, i);
  t.size === 0 ? Be.delete(e) : Be.set(e, new Set(t.keys())), St(n);
}
async function Re(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && Ie.has(e))
    return await Re(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await cn(n, e, r) };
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
    for (const l of Object.keys(e)) {
      L(l) > 128 && o("Resource_limit");
      const b = e[l];
      b !== void 0 && (s[l] = await Re(b, t + 1, [...n, l], r));
    }
    return s;
  }
  o("Invalid_request");
}
const tt = /* @__PURE__ */ new Map();
let Ye = !1, Ke = !1, Ze = !1;
function Ct() {
  if (tt.size !== 0) {
    if (!de) {
      Ze = !0;
      return;
    }
    Ke = !0, !Ye && (Ye = !0, Je(Promise.resolve().then(fn)));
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
  for (; Ke; ) {
    Ke = !1;
    for (const [e, t] of tt)
      try {
        await nt(e, t);
      } catch (n) {
        re("error", [n instanceof Error ? n : String(n)]);
      }
  }
  Ye = !1;
}
const Ie = /* @__PURE__ */ new WeakSet();
function dn(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, Ct());
    }
  };
  return Ie.add(n), n;
}
function Le(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), L(e) > 64 && o("Resource_limit"), e;
}
function E(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function A(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = G({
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
  if (!ge) return Promise.reject(new Z("Unsupported"));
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
      (l, b) => qe(l, async () => (await n(b), []))
    )
  );
}
function bt(e) {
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
}, mt = {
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
  return typeof t != "function" && o("Invalid_request"), we[e].push(t), mt[e] ? Promise.resolve() : g(
    (n) => n.subscribeEvent(
      e,
      (r, i) => qe(r, async () => {
        const s = k(i);
        for (const l of we[e]) await l(s);
        return [];
      })
    )
  ).then(
    () => {
      mt[e] = !0;
    },
    (n) => {
      const r = we[e].indexOf(t);
      throw r >= 0 && we[e].splice(r, 1), n;
    }
  );
}
const gn = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], yn = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function vt(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const b of Object.keys(n))
    ["url", "method", "headers", "body"].includes(b) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), L(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  gn.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const b = Object.entries(n.headers);
    b.length > 32 && o("Resource_limit");
    const P = /* @__PURE__ */ new Set();
    for (const [q, w] of b) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(q) || L(q) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), L(w) > 2048 && o("Resource_limit");
      const M = q.toLowerCase();
      (yn.has(M) || P.has(M)) && o("Invalid_request"), P.add(M), s[q] = w;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), L(n.body) > 24 * 1024 && o("Resource_limit"));
  const l = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (l.body = n.body), k(l);
}
function hn(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), G({
    status: n.status,
    headers: xt(n.headers),
    body: n.body
  });
}
const Ae = /* @__PURE__ */ new Map();
let be = null;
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
  const n = Ae.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: xt(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (Ae.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (Ae.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function mn() {
  if (!be) {
    const e = ne(
      "network",
      (t) => bn(t)
    );
    be = e, e.catch(() => {
      be === e && (be = null);
    });
  }
  return be;
}
function vn(e, t) {
  const n = k(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (L(n.key) > 64 || L(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function Ve(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = vn(e, t), i = r.key;
  await g((s) => s.registerSurface(r)), n !== void 0 && (await nt(i, n), tt.set(i, n));
}
function T(e, ...t) {
  const n = k([e, ...t]);
  return g((r) => r.graphSchema(n));
}
const Oe = /* @__PURE__ */ new Set();
function wt(e) {
  typeof e != "function" && o("Invalid_request"), (!he?.grantedCapabilities.includes("graph_read") || !he.grantedCapabilities.includes("db_query")) && o("Permission_denied"), we.db.length || ne("db", async (n) => {
    for (const r of [...Oe])
      Oe.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Oe.add(t), () => {
    Oe.delete(t);
  };
}
const S = G({
  ready: Qt,
  get baseInfo() {
    return he || o("Invalid_request"), he;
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
      const { properties: l = {}, ...b } = s, P = ke(l), q = He(b);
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
      const r = v(e), i = v(t), s = k(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([l, b]) => !["before", "children"].includes(l) || typeof b != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), g((l) => l.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = te(e), i = k(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = k(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, l] of Object.entries(i))
        s === "customUUID" ? (typeof l != "string" && o("Invalid_request"), He({ customUUID: l })) : s === "redirect" ? l !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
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
      const n = yt(t), r = v(e);
      return g(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      yt(t) && o("Unsupported");
      const n = v(e);
      return g((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = v(e);
      return g((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = v(e), i = te(t), s = He(n);
      return g((l) => l.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = v(e), i = te(t), s = k(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const b of Object.keys(s))
        b === "schema" && o("Unsupported"), b !== "properties" && o("Invalid_request");
      const l = "properties" in s ? s.properties : {};
      (!l || typeof l != "object" || Array.isArray(l)) && o("Invalid_request"), Object.keys(l).length > 32 && o("Resource_limit");
      for (const [b, P] of Object.entries(l))
        ve(b), P !== null && !["string", "number", "boolean"].includes(typeof P) && o("Unsupported");
      return g(
        (b) => b.updateBlock(
          r,
          i,
          l
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = v(e), s = ve(t), l = k(n);
      if (l === null && o("Invalid_request"), Array.isArray(l) || r?.reset || r?.entityId) {
        const b = k(r ?? {});
        for (const [P, q] of Object.entries(b))
          (!["reset", "entityId"].includes(P) || typeof q != "boolean") && o("Invalid_request");
        return T(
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
    onChanged: wt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), wt(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((l) => l.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: pt,
    datascriptQuery: pt,
    querySimple: on
  }),
  state: dn,
  ui: y,
  useSettingsSchema(e) {
    if (!ge) return Promise.reject(new Z("Unsupported"));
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
      const t = vt(e);
      return hn(await g((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = vt(e), r = pn(t);
      await mn();
      const i = k(await g((l) => l.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return Ae.set(s, r), G({
        streamId: s,
        async cancel() {
          Ae.delete(s), await g((l) => l.networkCancelStream(s));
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
      const i = await g((l) => l.showToast(e, r)), s = k(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return Ve("panel", e, t);
    },
    async setTree(e, t) {
      const n = Le(e);
      await nt(n, () => t);
    },
    async panel(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ve("panel", e, t);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(e, t) {
      return typeof t != "function" && o("Invalid_request"), Ve("popup", e, t);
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
      const n = Le(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await g((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = Le(e);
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
      return g((t) => t.navigate(bt(e)));
    },
    openInSidebar(e) {
      return g((t) => t.openInSidebar(bt(e)));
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
      if (!ge) return Promise.reject(new Z("Unsupported"));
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
          (s) => qe(s, async () => {
            const l = await t();
            return k(l), l;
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
async function Ot() {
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
async function qe(e, t) {
  de && o("Invalid_request"), de = e;
  try {
    const n = await t();
    return Ze && (Ze = !1, Ct()), await Ot(), n;
  } finally {
    try {
      for (; _e.length; ) {
        const n = _e.shift();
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
      _e.length = 0, Xe = 0, ue = 0, de = null;
    }
  }
}
async function On(e) {
  if (ge && o("Invalid_request"), Ge) return [];
  ge = !0;
  try {
    return await qe(e, async () => {
      he = Kt(await g((n) => n.getPluginInfo())), Ge = !0;
      const t = [];
      for (const n of Fe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(he);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await Ot(), [];
    });
  } catch (t) {
    for (const n of Fe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ge = !1;
  }
}
const fe = 96, Qe = 180, wn = 24, kn = 80, _n = 240, kt = 80, In = 1120, An = 680, ce = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, qn = "#33415566", Ee = "#7dd3fc", Pn = "#22d3ee", _t = "#c4b5fd", It = "#fbbf24", At = "#f472b6", Te = "#e2e8f0", me = "#94a3b8", qt = "#020617", Me = "#0f172acc", We = "#33415580";
function le(e) {
  return typeof e == "string" ? e : "";
}
function Pt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function xn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function jn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Ue(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function Sn(e, t, n, r) {
  const i = e.length, s = jn(xn(e.join("|"))), l = /* @__PURE__ */ new Map();
  e.forEach((_, V) => l.set(_, V));
  const b = [...e].sort((_, V) => (t[V] ?? 0) - (t[_] ?? 0) || _.localeCompare(V)), P = r && l.has(r) ? r : "", q = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), w = b.filter((_) => _ !== P).slice(0, q), M = new Set(w), O = /* @__PURE__ */ new Map();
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
        const K = O.get(_) ?? 0;
        D = Math.cos(K) * F, Q = Math.sin(K) * F;
      } else {
        const K = C.get(_) ?? [];
        let m = "", I = -1;
        for (const pe of K) {
          const J = t[pe] ?? 0;
          O.has(pe) && J > I && (m = pe, I = J);
        }
        const $ = m ? O.get(m) ?? 0 : Math.PI * 2 * (V * 0.61803398875 % 1), N = (s() - 0.5) * (m ? 0.42 : 0.18), z = (s() - 0.5) * 72, Pe = Math.min(46, Math.sqrt(Math.max(0, t[_] ?? 0)) * 9), xe = oe + z - Pe, je = $ + N;
        D = Math.cos(je) * xe, Q = Math.sin(je) * xe;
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
function Cn(e, t, n, r, i, s, l, b = 0) {
  const P = {}, q = {}, w = /* @__PURE__ */ new Map();
  for (const [m, I, $, N] of e) {
    if (!I || !N || I === N) continue;
    P[I] = m || I, P[N] = $ || N;
    const z = Ue(I, N);
    w.has(z) || (w.set(z, { id: z, source: I, target: N }), q[I] = (q[I] ?? 0) + 1, q[N] = (q[N] ?? 0) + 1);
  }
  if (t && !P[t] && (P[t] = n, q[t] = q[t] ?? 0), l)
    for (const [m, I] of l) q[m] = I;
  const M = [...w.values()], O = /* @__PURE__ */ new Map();
  for (const m of M)
    O.has(m.source) || O.set(m.source, []), O.has(m.target) || O.set(m.target, []), O.get(m.source).push(m.target), O.get(m.target).push(m.source);
  let C = /* @__PURE__ */ new Set();
  if (r === "local") {
    C.add(t);
    let m = [t];
    for (let I = 0; I < i; I += 1) {
      const $ = [];
      for (const N of m)
        for (const z of O.get(N) ?? [])
          C.has(z) || (C.add(z), $.push(z));
      m = $;
    }
  } else
    for (const m of Object.keys(P)) C.add(m);
  const F = s.trim().toLowerCase();
  if (F) {
    const m = /* @__PURE__ */ new Set();
    for (const I of C)
      if ((P[I] ?? "").toLowerCase().includes(F)) {
        m.add(I);
        for (const $ of O.get(I) ?? []) m.add($);
      }
    C = m;
  }
  const oe = C.size;
  let _ = [...C];
  _.length > fe && (_.sort((m, I) => m === t ? -1 : I === t ? 1 : (q[I] ?? 0) - (q[m] ?? 0) || (P[m] ?? "").localeCompare(P[I] ?? "")), _ = _.slice(0, fe));
  const V = new Set(_);
  let D = M.filter((m) => V.has(m.source) && V.has(m.target));
  const Q = D.length;
  if (D.length > Qe) {
    const m = /* @__PURE__ */ new Map();
    D.forEach((I, $) => {
      m.set(I.id, (q[I.source] ?? 0) + (q[I.target] ?? 0) - $ * 1e-4);
    }), D.sort((I, $) => (m.get($.id) ?? 0) - (m.get(I.id) ?? 0)), D = D.slice(0, Qe);
  }
  const K = Sn(_, q, D, t);
  for (const m of K) m.title = P[m.id] ?? m.id;
  return {
    nodes: K,
    edges: D,
    centerId: t,
    totalNodes: Math.max(oe, b),
    totalEdges: Q,
    truncated: oe > K.length || Q > D.length,
    mode: r,
    depth: i,
    query: s
  };
}
S.ready(async () => {
  const e = S.state(null), t = S.state(!1), n = S.state(""), r = S.state("local"), i = S.state(1), s = S.state(""), l = S.state(null), b = S.state(null), P = S.state(1), q = S.state(0), w = { offsetX: 180, offsetY: 80, scale: 1 }, M = { width: In, height: An };
  let O = null, C = null;
  async function F() {
    try {
      const c = (await S.App.getHostInfo())?.viewport;
      typeof c?.width == "number" && c.width > 0 && (M.width = c.width), typeof c?.height == "number" && c.height > 0 && (M.height = c.height);
    } catch {
    }
  }
  function oe(a, c = "") {
    return `[:find (sample ${a} ?edge)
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
  function _(a) {
    let c = "";
    for (const f of a)
      f === "\\" || f === '"' ? c += `\\${f}` : f === `
` ? c += "\\n" : f === "\r" ? c += "\\r" : f === "	" ? c += "\\t" : c += f;
    return `"${c}"`;
  }
  function V(a) {
    const c = a.trim().toLowerCase();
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
  function D(a = "") {
    return `[:find (distinct ?edge)
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?sp :block/uuid ?su]
      [?tp :block/uuid ?tu]
      [?tp :block/name ?tn]
      ${a}
      [(tuple ?su ?tu) ?edge]]`;
  }
  function Q(a, c) {
    const f = [...new Set(a.filter((h) => ce.test(h)))];
    if (!f.length) return null;
    const u = f.map((h) => `#uuid "${h}"`).join(" ");
    return D(`[(ground #{${u}}) ?ids]
      ${c === "both" ? `[(contains? ?ids ?su)]
        [(contains? ?ids ?tu)]` : `(or-join [?su ?tu ?ids]
        [(contains? ?ids ?su)]
        [(contains? ?ids ?tu)])`}`);
  }
  function K(a, c) {
    if (Array.isArray(a)) {
      if (a.length === 2 && typeof a[0] == "string" && typeof a[1] == "string" && ce.test(a[0]) && ce.test(a[1])) {
        c.push([a[0], a[1]]);
        return;
      }
      for (const f of a) K(f, c);
    }
  }
  function m(a) {
    const c = [];
    K(a, c);
    const f = /* @__PURE__ */ new Set(), u = [];
    for (const [d, h] of c) {
      if (d === h) continue;
      const x = Ue(d, h);
      f.has(x) || (f.add(x), u.push([d, h]));
    }
    return u;
  }
  async function I(a) {
    return m(await S.DB.q(a));
  }
  async function $(a, c) {
    const f = Q(a, c);
    return f ? I(f) : [];
  }
  function N(a) {
    return String(a instanceof Error ? a.message : a).includes("Resource_limit");
  }
  async function z(a, c, f = 0) {
    try {
      return await $(a, c);
    } catch (u) {
      if (!N(u) || a.length <= 1 || f >= 5) throw u;
      const d = Math.ceil(a.length / 2), h = await z(a.slice(0, d), c, f + 1), x = await z(a.slice(d), c, f + 1);
      return Pe(h, x);
    }
  }
  function Pe(...a) {
    const c = /* @__PURE__ */ new Set(), f = [];
    for (const u of a)
      for (const d of u) {
        const h = Ue(d[0], d[1]);
        c.has(h) || (c.add(h), f.push(d));
      }
    return f;
  }
  function xe(a) {
    const c = [...new Set(a.filter((u) => ce.test(u)))];
    return c.length ? `[:find ?title ?uuid
      :where
      [?page :block/title ?title]
      [?page :block/uuid ?uuid]
      [(ground #{${c.map((u) => `#uuid "${u}"`).join(" ")}}) ?ids]
      [(contains? ?ids ?uuid)]]` : null;
  }
  function je(a) {
    return (Array.isArray(a) ? a : []).filter(
      (c) => Array.isArray(c) && c.length >= 2 && typeof c[0] == "string" && typeof c[1] == "string"
    );
  }
  async function pe(a) {
    const c = /* @__PURE__ */ new Map(), f = [...new Set(a.filter((u) => ce.test(u)))];
    for (let u = 0; u < f.length; u += kt) {
      const d = xe(f.slice(u, u + kt));
      if (d)
        for (const [h, x] of je(await S.DB.q(d))) c.set(x, h || x);
    }
    return c;
  }
  async function J(a, c = []) {
    const f = new Set(c);
    for (const [d, h] of a)
      f.add(d), f.add(h);
    const u = await pe([...f]);
    return a.map(([d, h]) => [
      u.get(d) || d,
      d,
      u.get(h) || h,
      h
    ]);
  }
  function rt(...a) {
    const c = /* @__PURE__ */ new Set(), f = [];
    for (const u of a)
      for (const d of u) {
        const h = Ue(d[1], d[3]);
        c.has(h) || (c.add(h), f.push(d));
      }
    return f;
  }
  function Et(a, c) {
    const f = /* @__PURE__ */ new Map();
    for (const u of a)
      u[1] === c && u[3] !== c ? f.set(u[3], u[2] || u[3]) : u[3] === c && u[1] !== c && f.set(u[1], u[0] || u[1]);
    return [...f.entries()].map(([u, d]) => ({ id: u, title: d })).sort((u, d) => u.title.localeCompare(d.title) || u.id.localeCompare(d.id));
  }
  function Tt(a, c, f) {
    const u = /* @__PURE__ */ new Map();
    for (const d of a)
      u.set(d[1], (u.get(d[1]) ?? 0) + 1), u.set(d[3], (u.get(d[3]) ?? 0) + 1);
    return [...u.keys()].sort((d, h) => d === c ? -1 : h === c ? 1 : (u.get(h) ?? 0) - (u.get(d) ?? 0) || (f.get(d) ?? d).localeCompare(f.get(h) ?? h) || d.localeCompare(h));
  }
  async function Mt(a, c) {
    const f = await z([a], "either"), u = await J(f, [a]);
    if (!u.length) return u;
    const d = Et(u, a), h = [a, ...d.slice(0, fe - 1).map((H) => H.id)], x = await J(await z(h, "both"));
    if (c === 1) return rt(u, x);
    const X = [a, ...d.slice(0, kn).map((H) => H.id)], j = await J(await z(X, "either")), B = /* @__PURE__ */ new Map();
    for (const H of j)
      B.set(H[1], H[0] || H[1]), B.set(H[3], H[2] || H[3]);
    const Y = Tt(j, a, B).slice(0, fe), W = await J(await z(Y, "both"));
    return rt(u, j, W);
  }
  async function Bt(a, c) {
    let f = [];
    for (let j = 0; j < 2; j += 1)
      f = Pe(f, await I(oe(_n, V(c))));
    const u = /* @__PURE__ */ new Map();
    for (const [j, B] of f)
      u.set(j, (u.get(j) ?? 0) + 1), u.set(B, (u.get(B) ?? 0) + 1);
    const d = [...u.entries()].sort((j, B) => B[1] - j[1] || j[0].localeCompare(B[0])).slice(0, fe).map(([j]) => j);
    a && ce.test(a) && !d.includes(a) && (d.length >= fe ? d[d.length - 1] = a : d.push(a));
    const h = new Set(d), x = f.filter(([j, B]) => h.has(j) || h.has(B)).slice(0, Qe);
    return { rows: await J(x, d), degrees: u, scannedNodes: u.size };
  }
  async function ie() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let a = await S.Editor.getCurrentPage();
        const c = a?.page?.id;
        c != null && (a = await S.Editor.getPage(c));
        const f = le(a?.uuid) || le(a?.name) || le(a?.title), u = le(a?.title) || le(a?.originalName) || le(a?.name) || "Current page", d = r.value === "global" ? await Bt(f, s.value) : null, h = d ? d.rows : await Mt(f, i.value), x = f || h[0]?.[1] || "";
        e.value = Cn(h, x, u, r.value, i.value, s.value, d?.degrees, d?.scannedNodes ?? 0), b.value = x || null, await F(), ot(!1);
      } catch (a) {
        n.value = a instanceof Error ? a.message : String(a);
      } finally {
        t.value = !1;
      }
    }
  }
  function ot(a = !0) {
    const c = e.value;
    if (!c || c.nodes.length === 0) return;
    let f = 1 / 0, u = -1 / 0, d = 1 / 0, h = -1 / 0;
    for (const B of c.nodes)
      f = Math.min(f, B.x), u = Math.max(u, B.x), d = Math.min(d, B.y), h = Math.max(h, B.y);
    const x = Math.max(120, u - f + 260), X = Math.max(120, h - d + 200), j = Math.max(0.25, Math.min(1.8, Math.min(M.width / x, M.height / X)));
    w.scale = j, w.offsetX = 70 + (M.width - x * j) / 2 - f * j, w.offsetY = 70 + (M.height - X * j) / 2 - d * j, P.value = w.scale >= 1.15 ? 2 : w.scale >= 0.7 ? 1 : 0, a && (q.value += 1);
  }
  function Rt(a, c) {
    const f = e.value;
    if (!f) return null;
    let u = null, d = 1 / 0;
    for (const h of f.nodes) {
      const x = Math.hypot(h.x - a, h.y - c), X = Math.max(12, h.radius + 5);
      x <= X && x < d && (u = h, d = x);
    }
    return u;
  }
  function Ut(a) {
    const c = a;
    if (!c || typeof c.x != "number" || typeof c.y != "number") return;
    const f = Rt(c.x, c.y);
    if (c.type === "down") {
      O = { x: c.x, y: c.y, id: f?.id ?? null };
      return;
    }
    if (c.type === "move") {
      const u = f?.id ?? null;
      l.value !== u && (l.value = u);
      return;
    }
    if (c.type === "up" && O) {
      const u = Math.hypot(c.x - O.x, c.y - O.y), d = f?.id ?? null, h = O.id;
      if (O = null, u < 7 && d && d === h) {
        b.value = d;
        const x = Date.now();
        C?.id === d && x - C.at < 450 ? (C = null, S.UI.setPopupVisible("main", !1).then(
          () => S.App.navigate({ kind: "page", uuid: d })
        )) : C = { id: d, at: x };
      }
    }
  }
  function zt(a) {
    const c = a;
    if (!c || typeof c.deltaY != "number") return;
    const f = w.scale, u = Math.min(3.2, Math.max(0.25, f * Math.exp(c.deltaY * 15e-4)));
    if (Math.abs(u - f) < 1e-4) return;
    const d = typeof c.x == "number" ? c.x : 0, h = typeof c.y == "number" ? c.y : 0, x = w.offsetX + d * f, X = w.offsetY + h * f;
    w.scale = u, w.offsetX = x - d * u, w.offsetY = X - h * u;
    const j = u >= 1.15 ? 2 : u >= 0.7 ? 1 : 0;
    P.value !== j ? P.value = j : q.value += 1;
  }
  await S.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    q.value;
    const a = e.value, c = [], f = /* @__PURE__ */ new Map();
    if (a) {
      for (const p of a.edges)
        f.has(p.source) || f.set(p.source, /* @__PURE__ */ new Set()), f.has(p.target) || f.set(p.target, /* @__PURE__ */ new Set()), f.get(p.source).add(p.target), f.get(p.target).add(p.source);
      const Y = new Map(a.nodes.map((p) => [p.id, p])), W = [], H = [];
      let it = 0;
      const st = (p, R, U, se) => {
        p.length && (c.push(y.path({
          key: `${se}-batch-${it}`,
          x: 0,
          y: 0,
          commands: [...p],
          stroke: R,
          strokeWidth: U
        })), p.length = 0, it += 1);
      }, at = () => st(W, qn, 1, "edge"), ct = () => st(H, Ee, 2, "active-edge"), ee = l.value, lt = ee ? f.get(ee) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), Dt = new Set([...a.nodes].sort((p, R) => R.degree - p.degree || p.title.localeCompare(R.title)).slice(0, P.value >= 2 ? 18 : 10).map((p) => p.id));
      for (const p of a.edges) {
        const R = Y.get(p.source), U = Y.get(p.target);
        if (!R || !U) continue;
        ee !== null && (p.source === ee || p.target === ee) ? (H.push(
          { type: "move", x: R.x, y: R.y },
          { type: "line", x: U.x, y: U.y }
        ), H.length >= 240 && ct()) : (W.push(
          { type: "move", x: R.x, y: R.y },
          { type: "line", x: U.x, y: U.y }
        ), W.length >= 240 && at());
      }
      at(), ct();
      const $t = lt.size <= wn;
      for (const p of a.nodes) {
        const R = p.id === a.centerId, U = p.id === ee || p.id === b.value, se = ee !== null && lt.has(p.id), ut = ee !== null && !U && !se, $e = Dt.has(p.id), Nt = R || U || se && $t || $e, Ne = R ? It : U ? Ee : se ? _t : $e ? At : Pn, Ht = ut ? "#64748b" : Te, Se = Math.max(3, Math.round(p.radius * 2));
        if (R || U || $e) {
          const ae = Se + (U ? 12 : 8);
          c.push(y.positioned({
            key: `halo-${p.id}`,
            x: p.x - ae / 2,
            y: p.y - ae / 2,
            child: y.circle({ diameter: ae, fill: `${Ne}22`, stroke: `${Ne}44`, strokeWidth: 1 })
          }));
        }
        if (c.push(y.positioned({
          key: `node-${p.id}`,
          x: p.x - Se / 2,
          y: p.y - Se / 2,
          child: y.circle({
            diameter: Se,
            fill: ut ? "#475569" : Ne,
            stroke: U ? "#f8fafc" : "#020617",
            strokeWidth: U ? 2 : 1
          })
        })), Nt) {
          const ae = Pt(p.title, 24), ft = Math.max(34, Array.from(ae).length * 7 + 14), dt = a.nodes.find((Vt) => Vt.id === a.centerId), Lt = dt ? p.x > dt.x : !1;
          c.push(y.positioned({
            key: `label-${p.id}`,
            x: R ? p.x - ft / 2 : Lt ? p.x - p.radius - 10 - ft : p.x + p.radius + 10,
            y: R ? p.y + p.radius + 10 : p.y - 11,
            child: y.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: U ? "#0f172af2" : "#020617cc",
              borderColor: U ? `${Ee}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [y.text({ content: ae, size: R ? 13 : 11, weight: R || U ? 700 : 500, color: Ht, lineHeight: 15 })])
          }));
        }
      }
    }
    const u = a?.nodes.find((Y) => Y.id === b.value) ?? null, d = u ? f.get(u.id)?.size ?? 0 : 0, h = n.value || (a ? `${a.nodes.length} shown · ${a.edges.length} links · ${a.totalNodes} connected pages scanned${a.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), x = y.column({
      gap: 8,
      padding: 12,
      width: 318,
      background: Me,
      borderColor: We,
      borderWidth: 1,
      cornerRadius: 14,
      shadow: !0
    }, [
      y.row({ gap: 8, cross: "center" }, [
        y.column({ gap: 2, shrink: 1 }, [
          y.text({ content: "Graph View", size: 17, weight: 700, color: Te, lineHeight: 21 }),
          y.text({ content: r.value === "local" ? "Entity neighborhood" : "Ranked graph constellation", size: 11, color: me, lineHeight: 14 })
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
          onChange: (Y) => {
            s.value = String(Y?.value ?? "");
          },
          onSubmit: () => void ie()
        }),
        y.button({ label: t.value ? "…" : "Apply", variant: "primary", onPress: () => void ie() })
      ]),
      y.text({ content: h, size: 11, color: n.value ? "#fca5a5" : me, lineHeight: 15 })
    ]), X = y.row({
      gap: 6,
      padding: 8,
      cross: "center",
      background: Me,
      borderColor: We,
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
      y.button({ label: "Fit", variant: "outline", onPress: () => void F().then(() => ot()) }),
      y.button({ label: "Close", variant: "ghost", onPress: () => void S.UI.setPopupVisible("main", !1) })
    ]), j = (Y, W) => y.row({ gap: 7, cross: "center" }, [
      y.circle({ diameter: 8, fill: Y }),
      y.text({ content: W, size: 11, color: me, lineHeight: 14 })
    ]), B = u ? y.column({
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
        y.text({ content: Pt(u.title, 38), size: 15, weight: 700, color: Te, lineHeight: 19 }),
        y.text({ content: `${u.degree} references · ${d} visible neighbors`, size: 11, color: me, lineHeight: 14 })
      ]),
      y.row({ gap: 6, flexWrap: !0 }, [
        y.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void S.UI.setPopupVisible("main", !1).then(
            () => S.App.navigate({ kind: "page", uuid: u.id })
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
      j(It, "Current page"),
      j(At, "Highly connected hub"),
      j(_t, "Neighbor of focus"),
      y.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !a || a.nodes.length === 0 ? y.overlay([
      y.column({ background: qt, heightViewport: 1 }, []),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [x]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [X]) }),
      y.align({ alignment: "center", child: y.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Me, borderColor: We, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        y.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: Te, align: "center" }),
        y.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : me, align: "center", lineHeight: 16 })
      ]) })
    ]) : y.overlay([
      y.canvas({
        children: c,
        background: qt,
        offsetX: w.offsetX,
        offsetY: w.offsetY,
        scale: w.scale,
        panEnabled: !0,
        onPointer: Ut,
        onWheel: zt,
        onViewport: (Y) => {
          const W = Y;
          !W || typeof W.offsetX != "number" || (w.offsetX = W.offsetX, w.offsetY = W.offsetY ?? w.offsetY, w.scale = W.scale ?? w.scale);
        }
      }),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [x]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [X]) }),
      y.align({ alignment: "bottom-leading", child: y.column({ padding: 16 }, [B]) })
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
