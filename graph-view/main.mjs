const ze = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
class L extends Error {
  constructor(t) {
    super(t), this.code = t, this.name = "PluginError";
  }
}
const ft = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function o(e) {
  throw new L(e);
}
function H(e) {
  let t = 0;
  for (const n of e) {
    const r = n.codePointAt(0);
    r >= 55296 && r <= 57343 && o("Invalid_request"), t += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
  }
  return t;
}
function m(e) {
  let t = 0, n = 0;
  const r = /* @__PURE__ */ new Set();
  function i(a) {
    const u = H(a);
    return n += u, (u > 32768 || n > 65536) && o("Resource_limit"), a;
  }
  function s(a, u) {
    if ((++t > 4096 || u > 16 || (n += 16) > 65536) && o("Resource_limit"), a === null) return null;
    if (typeof a == "boolean") return a;
    if (typeof a == "string") return i(a);
    if (typeof a == "number")
      return Number.isFinite(a) || o("Invalid_request"), a;
    (typeof a != "object" || r.has(a)) && o("Invalid_request");
    const A = Array.isArray(a), y = Object.getPrototypeOf(a);
    (A ? y !== Array.prototype : y !== Object.prototype && y !== null) && o("Invalid_request"), r.add(a);
    try {
      const w = Object.getOwnPropertyDescriptors(a);
      if (Reflect.ownKeys(w).some((z) => typeof z != "string") && o("Invalid_request"), A)
        return a.length > 4096 && o("Resource_limit"), Object.keys(w).length !== a.length + 1 && o("Invalid_request"), Array.from({ length: a.length }, (z, U) => {
          const R = w[String(U)];
          return (!R || !("value" in R)) && o("Invalid_request"), s(R.value, u + 1);
        });
      const _ = /* @__PURE__ */ Object.create(null);
      for (const z of Object.keys(w)) {
        const U = w[z];
        "value" in U || o("Invalid_request"), U.value !== void 0 && (_[i(z)] = s(U.value, u + 1));
      }
      return _;
    } finally {
      r.delete(a);
    }
  }
  return s(e, 0);
}
function h(e) {
  if (typeof e == "number")
    return (!Number.isInteger(e) || e <= 0 || e > 2147483647) && o("Invalid_request"), e;
  if (typeof e == "string")
    return m(e), e.length || o("Invalid_request"), e;
  const t = m(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).length !== 1 || typeof t.uuid != "string") && o("Invalid_request"), { uuid: t.uuid };
}
function $e(e) {
  if (e === void 0) return !1;
  const t = m(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "includeChildren") || "includeChildren" in t && typeof t.includeChildren != "boolean") && o("Invalid_request"), t.includeChildren === !0;
}
function dt(e) {
  typeof e != "string" && o("Invalid_request"), m(e);
  const t = e.startsWith(":") ? e.slice(1) : e;
  return /^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(t) || o("Invalid_request"), t;
}
function V(e) {
  return new Proxy(Object.freeze(e), {
    get(t, n, r) {
      if (n !== "then")
        return typeof n == "string" && !Object.prototype.hasOwnProperty.call(t, n) && o("Unsupported"), Reflect.get(t, n, r);
    }
  });
}
function Qe(e) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), e));
}
function me(e) {
  const t = m(e === void 0 ? {} : e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    ["properties", "schema"].includes(n) && o("Unsupported"), n === "customUUID" ? (typeof r != "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      r
    )) && o("Invalid_request") : (!["before", "sibling", "start", "end", "autoOrderedList"].includes(n) || typeof r != "boolean") && o("Invalid_request");
  return (t.start && t.end || (t.before || t.sibling) && (t.start || t.end)) && o("Invalid_request"), t;
}
function ce(e, t = !1) {
  const n = m(e);
  (!n || typeof n != "object" || Array.isArray(n)) && o("Invalid_request");
  const r = Object.entries(n);
  r.length > 32 && o("Resource_limit");
  for (const [i, s] of r)
    se(i), s === null ? t || o("Invalid_request") : typeof s != "string" && typeof s != "number" && typeof s != "boolean" && o("Unsupported");
  return Object.fromEntries(r);
}
function yt(e) {
  const t = m(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function gt(e) {
  const t = m(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const u of Object.keys(s))
      (u === "uuid" || u === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(u) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const a = ce(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(a).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: X(s.content),
      properties: a,
      children: Array.isArray(s.children) ? s.children.map(i) : []
    };
  };
  return (Array.isArray(t) ? t : [t]).map(i);
}
function Ne(e) {
  const t = m(e);
  return (!t || typeof t != "object" || Array.isArray(t) || Object.keys(t).some((n) => n !== "properties")) && o("Invalid_request"), ce("properties" in t ? t.properties : {});
}
function se(e) {
  return (typeof e != "string" || !e.length || !/^[a-zA-Z0-9_-]+$/.test(e)) && o("Invalid_request"), H(e) > 64 && o("Resource_limit"), e;
}
function X(e) {
  return typeof e != "string" && o("Invalid_request"), m(e);
}
function ht(e, t, n = !1) {
  if (e === void 0) return;
  const r = m(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function pt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > ze.length || t.some((n) => !ze.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), V({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let te = null, oe = null, Ae = !1, ne = !1;
const re = /* @__PURE__ */ new Set(), qe = [], le = [];
let Pe = 0;
function Oe(e) {
  return re.add(e), Promise.prototype.then.call(
    e,
    () => re.delete(e),
    () => re.delete(e)
  ), e;
}
class bt extends Promise {
  then(t, n) {
    return Oe(super.then(t, n));
  }
}
function c(e) {
  if (!te) return Promise.reject(new L("Invalid_request"));
  const t = e(te).catch((n) => {
    throw typeof n == "string" && ft.has(n) ? new L(n) : n;
  });
  return Oe(t);
}
function vt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new L("Unsupported")) : Ae ? e === void 0 ? Promise.resolve() : Promise.reject(new L("Unsupported")) : new bt(
    (t, n) => qe.push({ callback: e, resolve: t, reject: n })
  );
}
const mt = 32, wt = 8192, kt = 2048;
let ee = 0;
function _t(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(m(e));
  } catch (t) {
    if (t instanceof L) return `<${t.code}>`;
    throw t;
  }
}
function It(e, t) {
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
function Z(e, t) {
  if (le.length >= mt) {
    ee++;
    return;
  }
  const n = It(
    t.map(_t).join(" "),
    kt
  ), r = H(n);
  if (Pe + r > wt) {
    ee++;
    return;
  }
  Pe += r, le.push({ level: e, text: n });
}
function He(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = m({ query: e, inputs: t });
  return c(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function At(e) {
  const t = m(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return c((n) => n.querySimple(t));
}
const Ce = /* @__PURE__ */ new Map(), be = /* @__PURE__ */ new Map(), he = /* @__PURE__ */ new Map();
function qt(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function Pt(e) {
  return c(
    (t) => t.allocateCallback(
      (n, r) => de(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function xt(e, t, n) {
  const r = qt(e);
  n.set(r, t);
  let i = be.get(r);
  return i || (i = Pt((s) => {
    const a = Ce.get(r);
    if (a) return a(s);
  }), be.set(r, i)), i;
}
function Je(e) {
  Ce.delete(e);
  const t = be.get(e);
  return t ? (be.delete(e), t) : null;
}
function et(e) {
  e.length !== 0 && Promise.all(e).then((t) => c((n) => n.releaseCallbacks(t))).catch(
    (t) => Z("warn", [
      "released callback slots not returned to the host",
      t instanceof Error ? t : String(t)
    ])
  );
}
function jt(e, t) {
  const n = he.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = Je(i);
      s && r.push(s);
    }
  et(r);
}
function St(e, t) {
  const n = [];
  for (const r of [...he.get(e) ?? []])
    if (!t.has(r)) {
      const i = Je(r);
      i && n.push(i);
    }
  for (const [r, i] of t) Ce.set(r, i);
  t.size === 0 ? he.delete(e) : he.set(e, new Set(t.keys())), et(n);
}
async function pe(e, t, n, r) {
  if (t > 64 && o("Resource_limit"), e !== null && typeof e == "object" && ue.has(e))
    return await pe(e.value, t, n, r);
  if (typeof e == "function")
    return { slot: await xt(n, e, r) };
  if (e === null || typeof e == "boolean") return e;
  if (typeof e == "string")
    return H(e) > 65536 && o("Resource_limit"), e;
  if (typeof e == "number")
    return Number.isFinite(e) || o("Invalid_request"), e;
  if (Array.isArray(e)) {
    e.length > 512 && o("Resource_limit");
    const i = [];
    for (let s = 0; s < e.length; s++)
      i.push(await pe(e[s], t + 1, [...n, String(s)], r));
    return i;
  }
  if (typeof e == "object") {
    const i = Object.getPrototypeOf(e);
    i !== Object.prototype && i !== null && o("Invalid_request");
    const s = /* @__PURE__ */ Object.create(null);
    for (const a of Object.keys(e)) {
      H(a) > 128 && o("Resource_limit");
      const u = e[a];
      u !== void 0 && (s[a] = await pe(u, t + 1, [...n, a], r));
    }
    return s;
  }
  o("Invalid_request");
}
const Ee = /* @__PURE__ */ new Map();
let xe = !1, je = !1, Se = !1;
function tt() {
  if (Ee.size !== 0) {
    if (!te) {
      Se = !0;
      return;
    }
    je = !0, !xe && (xe = !0, Oe(Promise.resolve().then(Ot)));
  }
}
async function Te(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await pe(await t(), 0, [e], n);
    await c((i) => i.setUiTree(e, r)), St(e, n);
  } catch (r) {
    throw jt(e, n), r;
  }
}
async function Ot() {
  for (; je; ) {
    je = !1;
    for (const [e, t] of Ee)
      try {
        await Te(e, t);
      } catch (n) {
        Z("error", [n instanceof Error ? n : String(n)]);
      }
  }
  xe = !1;
}
const ue = /* @__PURE__ */ new WeakSet();
function Ct(e) {
  let t = e;
  const n = {
    get value() {
      return t;
    },
    set value(r) {
      Object.is(r, t) || (t = r, tt());
    }
  };
  return ue.add(n), n;
}
function we(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), H(e) > 64 && o("Resource_limit"), e;
}
function O(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function k(e, t) {
  return Object.freeze({ type: e, ...t });
}
const C = V({
  text(e) {
    return typeof e == "string" ? k("text", { content: e }) : (O(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), k("text", e));
  },
  button(e) {
    return O(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), k("button", e);
  },
  input(e) {
    return O(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), k("text-input", e);
  },
  checkbox(e) {
    return O(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), k("checkbox", e);
  },
  link(e) {
    return O(e, ["label", "url"]), k("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? k("column", { children: e }) : (O(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), k("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? k("row", { children: e }) : (O(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !ue.has(e.flexWrap) && o("Invalid_request"), k("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return k("grid", { columns: 1, children: e });
    O(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && ue.has(n)) && o("Invalid_request"), k("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return O(e, ["diameter", "fill", "stroke", "strokeWidth"]), k("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return O(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), k("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? k("overlay", { children: e }) : (O(e, ["alignment", "children"]), k("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return O(e, ["alignment", "child"]), k("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return O(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), k("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && ue.has(t)) && o("Invalid_request"), k("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
  },
  divider() {
    return k("divider", {});
  },
  spacer(e) {
    return k("spacer", e === void 0 ? {} : { size: e });
  },
  progress(e) {
    return k("progress", { value: e });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(e, t) {
    return Array.isArray(e) ? k("canvas", { children: e }) : (O(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), k("canvas", {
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
    return O(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), k("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return O(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), k("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return O(e, ["tex", "display", "color", "fontSize"]), k("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? k("rich-text", { runs: e }) : (O(e, ["runs"]), k("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return O(e, ["key", "group", "child"]), k("drop-target", e);
  },
  dragSource(e) {
    O(
      e,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"]
    );
    for (const t of [e.onDragStart, e.onDragOver, e.onDrop, e.onDragCancel])
      t !== void 0 && typeof t != "function" && o("Invalid_request");
    return k("drag-source", e);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(e) {
    return O(e, ["uuid", "editable"]), k("block", e);
  }
});
function ye(e, t, n) {
  if (!ne) return Promise.reject(new L("Unsupported"));
  typeof n != "function" && o("Invalid_request");
  const r = m(t);
  (!r || typeof r.key != "string" || typeof r.label != "string" || !r.key.length || !r.label.length || r.key.length > 64 || r.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(r.key)) && o("Invalid_request"), e === "shortcut" && typeof r.binding != "string" && o("Invalid_request");
  const i = {
    kind: e,
    key: r.key,
    label: r.label
  };
  return typeof r.icon == "string" && (i.icon = r.icon), typeof r.text == "string" && r.text.length > 0 && r.text.length <= 8 && (i.text = r.text), r.flip === !0 && (i.flip = !0), typeof r.binding == "string" && (i.binding = r.binding), c(
    (s) => s.registerChrome(
      m(i),
      (a, u) => de(a, async () => (await n(u), []))
    )
  );
}
function Ve(e) {
  const t = m(e);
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
const ae = {
  db: [],
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
}, Fe = {
  db: !1,
  settings: !1,
  theme: !1,
  graph: !1,
  key: !1,
  network: !1,
  "link-hover": !1,
  "macro-render": !1
};
function Y(e, t) {
  return typeof t != "function" && o("Invalid_request"), ae[e].push(t), Fe[e] ? Promise.resolve() : c(
    (n) => n.subscribeEvent(
      e,
      (r, i) => de(r, async () => {
        const s = m(i);
        for (const a of ae[e]) await a(s);
        return [];
      })
    )
  ).then(
    () => {
      Fe[e] = !0;
    },
    (n) => {
      const r = ae[e].indexOf(t);
      throw r >= 0 && ae[e].splice(r, 1), n;
    }
  );
}
const Et = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], Tt = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function We(e) {
  const t = m(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  for (const u of Object.keys(n))
    ["url", "method", "headers", "body"].includes(u) || o("Invalid_request");
  const r = typeof n.url == "string" ? /^https?:\/\/([^/?#]*)/i.exec(n.url)?.[1] : void 0;
  (typeof n.url != "string" || r === void 0 || r.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(r)) && o("Invalid_request"), H(n.url) > 2048 && o("Resource_limit");
  const i = n.method === void 0 ? "GET" : String(n.method).toUpperCase();
  Et.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const u = Object.entries(n.headers);
    u.length > 32 && o("Resource_limit");
    const A = /* @__PURE__ */ new Set();
    for (const [y, w] of u) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(y) || H(y) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), H(w) > 2048 && o("Resource_limit");
      const _ = y.toLowerCase();
      (Tt.has(_) || A.has(_)) && o("Invalid_request"), A.add(_), s[y] = w;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), H(n.body) > 24 * 1024 && o("Resource_limit"));
  const a = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (a.body = n.body), m(a);
}
function Bt(e) {
  const t = m(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  const n = t;
  return (typeof n.status != "number" || !Number.isInteger(n.status) || !n.headers || typeof n.headers != "object" || Array.isArray(n.headers) || typeof n.body != "string") && o("Invalid_request"), V({
    status: n.status,
    headers: Qe(n.headers),
    body: n.body
  });
}
const fe = /* @__PURE__ */ new Map();
let ie = null;
function Mt(e) {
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
async function Ut(e) {
  const t = e.streamId;
  if (typeof t != "number" || !Number.isInteger(t)) return;
  const n = fe.get(t);
  if (!n) return;
  const r = e.type;
  r === "response" && n.onResponse ? await n.onResponse({
    status: typeof e.status == "number" ? e.status : 0,
    headers: Qe(
      e.headers || {}
    )
  }) : r === "chunk" && n.onChunk ? await n.onChunk(typeof e.chunk == "string" ? e.chunk : "") : r === "done" ? (fe.delete(t), n.onDone && await n.onDone({ truncated: e.truncated === !0 })) : r === "error" && (fe.delete(t), n.onError && await n.onError({
    error: typeof e.error == "string" ? e.error : "network request failed"
  }));
}
function Rt() {
  if (!ie) {
    const e = Y(
      "network",
      (t) => Ut(t)
    );
    ie = e, e.catch(() => {
      ie === e && (ie = null);
    });
  }
  return ie;
}
function Dt(e, t) {
  const n = m(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (H(n.key) > 64 || H(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function ke(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = Dt(e, t), i = r.key;
  await c((s) => s.registerSurface(r)), n !== void 0 && (await Te(i, n), Ee.set(i, n));
}
function M(e, ...t) {
  const n = m([e, ...t]);
  return c((r) => r.graphSchema(n));
}
const ge = /* @__PURE__ */ new Set();
function Le(e) {
  typeof e != "function" && o("Invalid_request"), (!oe?.grantedCapabilities.includes("graph_read") || !oe.grantedCapabilities.includes("db_query")) && o("Permission_denied"), ae.db.length || Y("db", async (n) => {
    for (const r of [...ge])
      ge.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return ge.add(t), () => {
    ge.delete(t);
  };
}
const S = V({
  ready: vt,
  get baseInfo() {
    return oe || o("Invalid_request"), oe;
  },
  Editor: V({
    getAllTags: () => M("getAllTags"),
    getAllProperties: () => M("getAllProperties"),
    getTagsByName: (e) => M("getTagsByName", e),
    getTag: (e) => M("getTag", h(e)),
    getTagObjects: (e) => M("getTagObjects", h(e)),
    getProperty: (e) => M("getProperty", e),
    async createTag(e, t = {}) {
      const { tagProperties: n, ...r } = t;
      if (n === void 0)
        return M("createTag", e, r);
      const i = m(n);
      Array.isArray(i) || o("Invalid_request"), i.length > 32 && o("Resource_limit");
      for (const s of i)
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), se(s.name);
      return M("createTagWithProperties", e, r, i);
    },
    upsertProperty(e, t = {}, n = {}) {
      return M("upsertProperty", e, t, n);
    },
    removeProperty: (e) => M("removeProperty", e),
    addBlockTag(e, t) {
      return M("addBlockTag", h(e), h(t));
    },
    removeBlockTag(e, t) {
      return M("removeBlockTag", h(e), h(t));
    },
    addTagProperty(e, t) {
      return M("addTagProperty", h(e), h(t));
    },
    removeTagProperty(e, t) {
      return M("removeTagProperty", h(e), h(t));
    },
    addTagExtends(e, t) {
      return M("addTagExtends", h(e), h(t));
    },
    removeTagExtends(e, t) {
      return M("removeTagExtends", h(e), h(t));
    },
    setPropertyNodeTags(e, t) {
      return M("setPropertyNodeTags", h(e), t);
    },
    addPropertyValueChoices(e, t) {
      return M("addPropertyValueChoices", h(e), t.map(h));
    },
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(e) {
      return Y("macro-render", e);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(e) {
      (e === null || typeof e != "object") && o("Invalid_request");
      const t = { enabled: e.enabled !== !1 };
      typeof e.width == "number" && (t.width = e.width), typeof e.color == "string" && (t.color = e.color), await c((n) => n.setBulletThreading(t));
    },
    insertBatchBlock(e, t, n = {}) {
      const r = h(e), i = gt(t), s = yt(n);
      return c((a) => a.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = h(e), i = X(t), s = Ne(n);
      return c(
        (a) => a.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = h(e), i = X(t), s = Ne(n);
      return c(
        (a) => a.insertPageBlock(r, i, "append", s)
      );
    },
    patchBlockProperties(e, t) {
      const n = h(e), r = ce(t, !0);
      return c((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    setBlockProperties(e, t) {
      const n = h(e), r = ce(t);
      return c((i) => i.patchBlockProperties(n, r)).then(
        () => {
        }
      );
    },
    createBlock(e, t, n = {}) {
      const r = h(e), i = X(t), s = m(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      const { properties: a = {}, ...u } = s, A = ce(a), y = me(u);
      return c(
        (w) => w.createBlockWithProperties(r, i, y, A)
      );
    },
    getCurrentPageBlocksTree() {
      return c((e) => e.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return c((e) => e.getSelectedBlocks());
    },
    getBlockProperty(e, t) {
      const n = h(e), r = dt(t);
      return c((i) => i.getBlockProperty(n, r));
    },
    getPageProperties(e) {
      const t = h(e);
      return c((n) => n.getPageProperties(t));
    },
    getTodayPage() {
      return c((e) => e.getTodayPage());
    },
    getAllPages(...e) {
      return e.length !== 0 && o("Unsupported"), c((t) => t.getAllPages());
    },
    getPageBlocksTree(e) {
      const t = h(e);
      return c((n) => n.getPageBlocksTree(t));
    },
    getBlockChildren(e) {
      const t = h(e);
      return c((n) => n.getBlockChildren(t));
    },
    removeBlock(e) {
      const t = h(e);
      return c((n) => n.removeBlock(t));
    },
    moveBlock(e, t, n = {}) {
      const r = h(e), i = h(t), s = m(n);
      return (!s || typeof s != "object" || Array.isArray(s) || Object.entries(s).some(
        ([a, u]) => !["before", "children"].includes(a) || typeof u != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), c((a) => a.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = X(e), i = m(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = m(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, a] of Object.entries(i))
        s === "customUUID" ? (typeof a != "string" && o("Invalid_request"), me({ customUUID: a })) : s === "redirect" ? a !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
      return c((s) => s.createPage(r, i));
    },
    renamePage(e, t) {
      const n = h(e), r = X(t);
      return r.trim() || o("Invalid_request"), c((i) => i.renamePage(n, r));
    },
    deletePage(e) {
      const t = h(e);
      return c((n) => n.deletePage(t));
    },
    getPreviousSiblingBlock(e) {
      const t = h(e);
      return c((n) => n.getSiblingBlock("previous", t));
    },
    getNextSiblingBlock(e) {
      const t = h(e);
      return c((n) => n.getSiblingBlock("next", t));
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
      const n = $e(t), r = h(e);
      return c(
        (i) => n ? i.getBlockTree(r) : i.getBlock(r)
      );
    },
    getPage(e, t) {
      $e(t) && o("Unsupported");
      const n = h(e);
      return c((r) => r.getPage(n));
    },
    getBlockProperties(e) {
      const t = h(e);
      return c((n) => n.getBlockProperties(t));
    },
    insertBlock(e, t, n) {
      const r = h(e), i = X(t), s = me(n);
      return c((a) => a.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = h(e), i = X(t), s = m(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const u of Object.keys(s))
        u === "schema" && o("Unsupported"), u !== "properties" && o("Invalid_request");
      const a = "properties" in s ? s.properties : {};
      (!a || typeof a != "object" || Array.isArray(a)) && o("Invalid_request"), Object.keys(a).length > 32 && o("Resource_limit");
      for (const [u, A] of Object.entries(a))
        se(u), A !== null && !["string", "number", "boolean"].includes(typeof A) && o("Unsupported");
      return c(
        (u) => u.updateBlock(
          r,
          i,
          a
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = h(e), s = se(t), a = m(n);
      if (a === null && o("Invalid_request"), Array.isArray(a) || r?.reset || r?.entityId) {
        const u = m(r ?? {});
        for (const [A, y] of Object.entries(u))
          (!["reset", "entityId"].includes(A) || typeof y != "boolean") && o("Invalid_request");
        return M(
          "assignProperty",
          i,
          s,
          Array.isArray(a) ? a : [a],
          u.reset ?? !1,
          u.entityId ?? !1
        );
      }
      return typeof a != "string" && typeof a != "number" && typeof a != "boolean" && o("Unsupported"), ht(r, ["reset", "entityId"], !0), c((u) => u.upsertBlockProperty(i, s, a));
    },
    removeBlockProperty(e, t) {
      const n = h(e), r = se(t);
      return c((i) => i.removeBlockProperty(n, r));
    },
    getPageLinkedReferences(e) {
      const t = h(e);
      return c((n) => n.getPageLinkedReferences(t));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(e, t) {
      return ye("block-context-menu", e, t);
    }
  }),
  DB: V({
    onChanged: Le,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), Le(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((a) => a.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: He,
    datascriptQuery: He,
    querySimple: At
  }),
  state: Ct,
  ui: C,
  useSettingsSchema(e) {
    if (!ne) return Promise.reject(new L("Unsupported"));
    (!Array.isArray(e) || e.length > 64) && o("Invalid_request");
    const t = e.map((n) => {
      const r = m(n);
      return (!r || typeof r != "object" || Array.isArray(r) || typeof r.key != "string" || !/^[a-zA-Z0-9_.-]+$/.test(r.key) || !["boolean", "number", "string", "enum"].includes(String(r.type))) && o("Invalid_request"), r.type === "enum" && !Array.isArray(r.choices) && o("Invalid_request"), r;
    });
    return c((n) => n.useSettingsSchema(t));
  },
  Settings: V({
    async all() {
      const e = await c((t) => t.getSettings());
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    },
    async get(e) {
      const t = await c((r) => r.getSettings());
      (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
      const n = t;
      return Object.prototype.hasOwnProperty.call(n, e) ? n[e] : null;
    },
    set(e, t) {
      (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request");
      const n = m(t);
      return typeof n != "boolean" && typeof n != "number" && typeof n != "string" && o("Unsupported"), c((r) => r.updateSetting(e, n));
    }
  }),
  Network: V({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(e) {
      const t = We(e);
      return Bt(await c((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = We(e), r = Mt(t);
      await Rt();
      const i = m(await c((a) => a.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return fe.set(s, r), V({
        streamId: s,
        async cancel() {
          fe.delete(s), await c((a) => a.networkCancelStream(s));
        }
      });
    }
  }),
  UI: V({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(e) {
      typeof e != "string" && o("Invalid_request"), await c((t) => t.writeClipboardText(e));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(e, t, n) {
      const r = t === void 0 ? "success" : t;
      (typeof e != "string" || !["success", "warning", "error"].includes(r)) && o("Invalid_request");
      const i = await c((a) => a.showToast(e, r)), s = m(i);
      return typeof s.key == "string" ? s.key : "";
    },
    /* Legacy panel entry point, unified with panel/popup: the same
       descriptor vocabulary and lifecycle. Passing a view binds it like
       panel(); omitting it leaves the surface for explicit setTree pushes. */
    registerPanel(e, t) {
      return ke("panel", e, t);
    },
    async setTree(e, t) {
      const n = we(e);
      await Te(n, () => t);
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
      (typeof e != "string" || typeof t != "boolean") && o("Invalid_request"), await c((n) => n.setSurfaceVisible(e, t));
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
      await c((n) => n.setSurfaceAnchor(e, t));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(e, t) {
      const n = we(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((r) => r.exportSurfacePng(n, t));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(e, t) {
      const n = we(e);
      (typeof t != "string" || t.length === 0 || t.length > 120 || t.indexOf("/") !== -1 || t.indexOf("\\") !== -1) && o("Invalid_request"), await c((r) => r.exportSurfaceSvg(n, t));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(e) {
      return Y("key", e);
    }
  }),
  App: V({
    navigate(e) {
      return c((t) => t.navigate(Ve(e)));
    },
    openInSidebar(e) {
      return c((t) => t.openInSidebar(Ve(e)));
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
      return ye("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return ye("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return ye("command-palette", e, t);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(e) {
      return Y("settings", e);
    },
    onThemeModeChanged(e) {
      return Y("theme", e);
    },
    onGraphChanged(e) {
      return Y("graph", e);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(e) {
      return Y("link-hover", e);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const e = m(await c((t) => t.getHostInfo()));
      return (!e || typeof e != "object" || Array.isArray(e)) && o("Invalid_request"), e;
    }
  }),
  Commands: V({
    registerEditorCommand(e, t) {
      if (!ne) return Promise.reject(new L("Unsupported"));
      typeof t != "function" && o("Invalid_request");
      const n = m(e);
      (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).length !== 2 || typeof n.key != "string" || typeof n.label != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.label.length || Array.from(n.label).some((i) => {
        const s = i.codePointAt(0);
        return s < 32 || s >= 127 && s <= 159;
      })) && o("Invalid_request"), (H(n.key) > 64 || H(n.label) > 128) && o("Resource_limit");
      const r = { key: n.key, label: n.label };
      return c(
        (i) => i.registerEditorCommand(
          r,
          (s) => de(s, async () => {
            const a = await t();
            return m(a), a;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: S });
Object.defineProperty(globalThis, "console", {
  value: V({
    log: (...e) => Z("info", e),
    info: (...e) => Z("info", e),
    warn: (...e) => Z("warn", e),
    error: (...e) => Z("error", e),
    debug: (...e) => Z("debug", e)
  })
});
async function nt() {
  for (; ; ) {
    for (; re.size; ) await Promise.allSettled([...re]);
    let e = !1;
    for (let t = 0; t < 8; t++)
      if (await Promise.resolve(), re.size) {
        e = !0;
        break;
      }
    if (!e) return;
  }
}
async function de(e, t) {
  te && o("Invalid_request"), te = e;
  try {
    const n = await t();
    return Se && (Se = !1, tt()), await nt(), n;
  } finally {
    try {
      for (; le.length; ) {
        const n = le.shift();
        await c((r) => r.log(n.level, n.text));
      }
      if (ee) {
        const n = ee;
        ee = 0, await c(
          (r) => r.log("warn", `${n} diagnostic messages dropped`)
        );
      }
    } catch {
    } finally {
      le.length = 0, Pe = 0, ee = 0, te = null;
    }
  }
}
async function en(e) {
  if (ne && o("Invalid_request"), Ae) return [];
  ne = !0;
  try {
    return await de(e, async () => {
      oe = pt(await c((n) => n.getPluginInfo())), Ae = !0;
      const t = [];
      for (const n of qe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(oe);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await nt(), [];
    });
  } catch (t) {
    for (const n of qe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ne = !1;
  }
}
const Ge = 180, Xe = 540, zt = 24, $t = 1120, Nt = 680, _e = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/name ?sn]
  [?tp :block/name ?tn]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]`, Ie = "]", Ht = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, Vt = "#334155", Ye = "#60a5fa", Ft = "#38bdf8", Wt = "#a78bfa", Lt = "#fbbf24", Ke = "#e2e8f0", Gt = "#94a3b8", Ze = "#020617";
function J(e) {
  return typeof e == "string" ? e : "";
}
function Xt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function Yt(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function Kt(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Zt(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function Qt(e, t, n, r) {
  const i = e.length, s = Kt(Yt(e.join("|"))), a = 130 + Math.sqrt(i) * 18, u = /* @__PURE__ */ new Map(), A = new Float64Array(i), y = new Float64Array(i), w = new Float64Array(i), _ = new Float64Array(i);
  e.forEach((B, x) => {
    u.set(B, x);
    const g = Math.PI * 2 * x / Math.max(1, i), j = (s() - 0.5) * 40;
    A[x] = B === r ? 0 : Math.cos(g) * (a + j), y[x] = B === r ? 0 : Math.sin(g) * (a + j);
  });
  const z = i <= 80 ? 120 : 80, U = u.get(r) ?? -1, R = 135;
  for (let B = 0; B < z; B += 1) {
    const x = 1 - B / z;
    for (let g = 0; g < i; g += 1)
      for (let j = g + 1; j < i; j += 1) {
        let d = A[g] - A[j], v = y[g] - y[j], E = d * d + v * v;
        E < 1 && (d = (s() - 0.5) * 2, v = (s() - 0.5) * 2, E = d * d + v * v + 0.01);
        const T = Math.sqrt(E), l = Math.min(8, 1650 / E) * x, f = d / T * l, p = v / T * l;
        g !== U && (w[g] += f, _[g] += p), j !== U && (w[j] -= f, _[j] -= p);
      }
    for (const g of n) {
      const j = u.get(g.source), d = u.get(g.target);
      if (j === void 0 || d === void 0) continue;
      const v = A[d] - A[j], E = y[d] - y[j], T = Math.max(1, Math.sqrt(v * v + E * E)), l = (T - R) * 0.018 * x, f = v / T * l, p = E / T * l;
      j !== U && (w[j] += f, _[j] += p), d !== U && (w[d] -= f, _[d] -= p);
    }
    for (let g = 0; g < i; g += 1)
      w[g] = (w[g] - A[g] * 6e-3 * x) * 0.78, _[g] = (_[g] - y[g] * 6e-3 * x) * 0.78, g === U ? (A[g] = 0, y[g] = 0, w[g] = 0, _[g] = 0) : (A[g] += Math.max(-18, Math.min(18, w[g])), y[g] += Math.max(-18, Math.min(18, _[g])));
  }
  return e.map((B, x) => ({
    id: B,
    title: B,
    degree: t[B] ?? 0,
    x: A[x],
    y: y[x],
    radius: 5 + Math.min(10, Math.sqrt(t[B] ?? 0) * 2.2)
  }));
}
function Jt(e, t, n, r, i, s) {
  const a = {}, u = {}, A = /* @__PURE__ */ new Map();
  for (const [d, v, E, T] of e) {
    if (!v || !T || v === T) continue;
    a[v] = d || v, a[T] = E || T;
    const l = Zt(v, T);
    A.has(l) || (A.set(l, { id: l, source: v, target: T }), u[v] = (u[v] ?? 0) + 1, u[T] = (u[T] ?? 0) + 1);
  }
  t && !a[t] && (a[t] = n, u[t] = u[t] ?? 0);
  const y = [...A.values()], w = /* @__PURE__ */ new Map();
  for (const d of y)
    w.has(d.source) || w.set(d.source, []), w.has(d.target) || w.set(d.target, []), w.get(d.source).push(d.target), w.get(d.target).push(d.source);
  let _ = /* @__PURE__ */ new Set();
  if (r === "local") {
    _.add(t);
    let d = [t];
    for (let v = 0; v < i; v += 1) {
      const E = [];
      for (const T of d)
        for (const l of w.get(T) ?? [])
          _.has(l) || (_.add(l), E.push(l));
      d = E;
    }
  } else
    for (const d of Object.keys(a)) _.add(d);
  const z = s.trim().toLowerCase();
  if (z) {
    const d = /* @__PURE__ */ new Set();
    for (const v of _)
      if ((a[v] ?? "").toLowerCase().includes(z)) {
        d.add(v);
        for (const E of w.get(v) ?? []) d.add(E);
      }
    _ = d;
  }
  const U = _.size;
  let R = [..._];
  R.length > Ge && (R.sort((d, v) => d === t ? -1 : v === t ? 1 : (u[v] ?? 0) - (u[d] ?? 0) || (a[d] ?? "").localeCompare(a[v] ?? "")), R = R.slice(0, Ge));
  const B = new Set(R);
  let x = y.filter((d) => B.has(d.source) && B.has(d.target));
  const g = x.length;
  if (x.length > Xe) {
    const d = /* @__PURE__ */ new Map();
    x.forEach((v, E) => {
      d.set(v.id, (u[v.source] ?? 0) + (u[v.target] ?? 0) - E * 1e-4);
    }), x.sort((v, E) => (d.get(E.id) ?? 0) - (d.get(v.id) ?? 0)), x = x.slice(0, Xe);
  }
  const j = Qt(R, u, x, t);
  for (const d of j) d.title = a[d.id] ?? d.id;
  return {
    nodes: j,
    edges: x,
    centerId: t,
    totalNodes: U,
    totalEdges: g,
    truncated: U > j.length || g > x.length,
    mode: r,
    depth: i,
    query: s
  };
}
S.ready(async () => {
  const e = S.state(null), t = S.state(!1), n = S.state(""), r = S.state("local"), i = S.state(1), s = S.state(""), a = S.state(null), u = S.state(1), A = S.state(0), y = { offsetX: 180, offsetY: 80, scale: 1 }, w = { width: $t, height: Nt };
  let _ = null;
  async function z() {
    try {
      const f = (await S.App.getHostInfo())?.viewport;
      typeof f?.width == "number" && f.width > 0 && (w.width = f.width), typeof f?.height == "number" && f.height > 0 && (w.height = f.height);
    } catch {
    }
  }
  function U(l) {
    return (Array.isArray(l) ? l : []).filter(
      (f) => Array.isArray(f) && f.length >= 4 && f.every((p) => typeof p == "string")
    );
  }
  function R(l) {
    const f = [...new Set(l.filter((I) => Ht.test(I)))];
    if (!f.length) return null;
    const p = f.map((I) => `#uuid "${I}"`).join(" ");
    return `${_e}
      (or-join [?su ?tu]
        [(contains? #{${p}} ?su)]
        [(contains? #{${p}} ?tu)])${Ie}`;
  }
  async function B(l) {
    return U(await S.DB.q(l));
  }
  async function x(l, f) {
    const p = R([l]);
    if (!p) return B(`${_e}${Ie}`);
    const I = await B(p);
    if (f === 1) return I;
    const q = /* @__PURE__ */ new Set([l]);
    for (const D of I)
      q.add(D[1]), q.add(D[3]);
    const P = R([...q]);
    return P ? B(P) : I;
  }
  async function g() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let l = await S.Editor.getCurrentPage();
        const f = l?.page?.id;
        f != null && (l = await S.Editor.getPage(f));
        const p = J(l?.uuid) || J(l?.name) || J(l?.title), I = J(l?.title) || J(l?.originalName) || J(l?.name) || "Current page", q = r.value === "global" ? await B(`${_e}${Ie}`) : await x(p, i.value), P = p || q[0]?.[1] || "";
        e.value = Jt(q, P, I, r.value, i.value, s.value), await z(), j(!1);
      } catch (l) {
        n.value = l instanceof Error ? l.message : String(l);
      } finally {
        t.value = !1;
      }
    }
  }
  function j(l = !0) {
    const f = e.value;
    if (!f || f.nodes.length === 0) return;
    let p = 1 / 0, I = -1 / 0, q = 1 / 0, P = -1 / 0;
    for (const K of f.nodes)
      p = Math.min(p, K.x), I = Math.max(I, K.x), q = Math.min(q, K.y), P = Math.max(P, K.y);
    const D = Math.max(120, I - p + 180), W = Math.max(120, P - q + 140), F = Math.max(0.25, Math.min(1.8, Math.min(w.width / D, w.height / W)));
    y.scale = F, y.offsetX = 70 + (w.width - D * F) / 2 - p * F, y.offsetY = 70 + (w.height - W * F) / 2 - q * F, u.value = y.scale >= 1.15 ? 2 : y.scale >= 0.7 ? 1 : 0, l && (A.value += 1);
  }
  function d(l, f) {
    const p = e.value;
    if (!p) return null;
    let I = null, q = 1 / 0;
    for (const P of p.nodes) {
      const D = Math.hypot(P.x - l, P.y - f), W = Math.max(12, P.radius + 5);
      D <= W && D < q && (I = P, q = D);
    }
    return I;
  }
  function v(l) {
    const f = l;
    if (!f || typeof f.x != "number" || typeof f.y != "number") return;
    const p = d(f.x, f.y);
    if (f.type === "down") {
      _ = { x: f.x, y: f.y, id: p?.id ?? null };
      return;
    }
    if (f.type === "move") {
      const I = p?.id ?? null;
      a.value !== I && (a.value = I);
      return;
    }
    if (f.type === "up" && _) {
      const I = Math.hypot(f.x - _.x, f.y - _.y), q = p?.id ?? null, P = _.id;
      _ = null, I < 7 && q && q === P && S.UI.setPopupVisible("main", !1).then(
        () => S.App.navigate({ kind: "page", uuid: q })
      );
    }
  }
  function E(l) {
    const f = l;
    if (!f || typeof f.deltaY != "number") return;
    const p = y.scale, I = Math.min(3.2, Math.max(0.25, p * Math.exp(f.deltaY * 15e-4)));
    if (Math.abs(I - p) < 1e-4) return;
    const q = typeof f.x == "number" ? f.x : 0, P = typeof f.y == "number" ? f.y : 0, D = y.offsetX + q * p, W = y.offsetY + P * p;
    y.scale = I, y.offsetX = D - q * I, y.offsetY = W - P * I;
    const F = I >= 1.15 ? 2 : I >= 0.7 ? 1 : 0;
    u.value !== F ? u.value = F : A.value += 1;
  }
  await S.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    A.value;
    const l = e.value, f = [], p = /* @__PURE__ */ new Map();
    if (l) {
      for (const b of l.edges)
        p.has(b.source) || p.set(b.source, /* @__PURE__ */ new Set()), p.has(b.target) || p.set(b.target, /* @__PURE__ */ new Set()), p.get(b.source).add(b.target), p.get(b.target).add(b.source);
      const q = new Map(l.nodes.map((b) => [b.id, b])), P = [], D = [];
      let W = 0;
      const F = (b, $, N, Q) => {
        b.length && (f.push(C.path({
          key: `${Q}-batch-${W}`,
          x: 0,
          y: 0,
          commands: [...b],
          stroke: $,
          strokeWidth: N
        })), b.length = 0, W += 1);
      }, K = () => F(P, Vt, 1, "edge"), Be = () => F(D, Ye, 2, "active-edge"), G = a.value, Me = G ? p.get(G) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), rt = u.value >= 2;
      for (const b of l.edges) {
        const $ = q.get(b.source), N = q.get(b.target);
        if (!$ || !N) continue;
        G !== null && (b.source === G || b.target === G) ? (D.push(
          { type: "move", x: $.x, y: $.y },
          { type: "line", x: N.x, y: N.y }
        ), D.length >= 240 && Be()) : (P.push(
          { type: "move", x: $.x, y: $.y },
          { type: "line", x: N.x, y: N.y }
        ), P.length >= 240 && K());
      }
      K(), Be();
      const ot = Me.size <= zt;
      for (const b of l.nodes) {
        const $ = b.id === l.centerId, N = b.id === G, Q = G !== null && Me.has(b.id), it = G !== null && !N && !Q, st = rt || $ || N || Q && ot || b.degree >= 5, at = $ ? Lt : N ? Ye : Q ? Wt : Ft, ct = it ? "#475569" : Ke, ve = Math.max(2, Math.round(b.radius * 2));
        if (f.push(C.positioned({
          key: `node-${b.id}`,
          x: b.x - ve / 2,
          y: b.y - ve / 2,
          child: C.circle({
            diameter: ve,
            fill: at,
            stroke: N ? "#f8fafc" : "#0f172a",
            strokeWidth: N ? 2 : 1
          })
        })), st) {
          const Ue = Xt(b.title), Re = Math.max(24, Array.from(Ue).length * 7), De = l.nodes.find((ut) => ut.id === l.centerId), lt = De ? b.x < De.x : !1;
          f.push(C.positioned({
            key: `label-${b.id}`,
            x: $ ? b.x - Re / 2 : lt ? b.x - b.radius - 8 - Re : b.x + b.radius + 8,
            y: $ ? b.y + b.radius + 8 : b.y - 9,
            child: C.text({ content: Ue, size: $ ? 14 : 12, weight: $ || N ? 700 : 500, color: ct, lineHeight: 16 })
          }));
        }
      }
    }
    const I = C.column({ gap: 8, padding: 12, background: "#020617" }, [
      C.row({ gap: 8, cross: "center", flexWrap: !0 }, [
        C.text({ content: "Graph View", size: 18, weight: 700, color: Ke, lineHeight: 24 }),
        C.button({
          label: r.value === "local" ? "Neighborhood" : "Global ranked",
          variant: "outline",
          onPress: () => {
            r.value = r.value === "local" ? "global" : "local", g();
          }
        }),
        C.button({
          label: `Depth ${i.value}`,
          variant: "outline",
          onPress: () => {
            i.value = i.value === 1 ? 2 : 1, r.value === "local" && g();
          }
        }),
        C.input({
          value: s.value,
          placeholder: "Filter titles…",
          onChange: (q) => {
            s.value = String(q?.value ?? "");
          },
          onSubmit: () => void g()
        }),
        C.button({ label: t.value ? "Loading…" : "Apply", variant: "primary", onPress: () => void g() }),
        C.button({ label: "Fit", variant: "outline", onPress: () => void z().then(() => j()) }),
        C.button({ label: "Close", variant: "outline", onPress: () => void S.UI.setPopupVisible("main", !1) })
      ]),
      C.text({
        content: n.value || (l ? `${l.nodes.length}/${l.totalNodes} nodes · ${l.edges.length}/${l.totalEdges} links${l.truncated ? " · ranked cap applied" : ""} · click a node to open it` : t.value ? "Loading graph relationships…" : "Open from a page to explore its local graph."),
        size: 12,
        color: n.value ? "#fca5a5" : Gt,
        lineHeight: 16
      })
    ]);
    return !l || l.nodes.length === 0 ? C.overlay([
      C.column({ background: Ze, heightViewport: 1 }, []),
      C.align({ alignment: "top-leading", child: I })
    ]) : C.overlay([
      C.canvas({
        children: f,
        background: Ze,
        offsetX: y.offsetX,
        offsetY: y.offsetY,
        scale: y.scale,
        panEnabled: !0,
        onPointer: v,
        onWheel: E,
        onViewport: (q) => {
          const P = q;
          !P || typeof P.offsetX != "number" || (y.offsetX = P.offsetX, y.offsetY = P.offsetY ?? y.offsetY, y.scale = P.scale ?? y.scale);
        }
      }),
      C.align({ alignment: "top-leading", child: I })
    ]);
  });
  async function T() {
    await S.UI.setPopupVisible("main", !0), await g();
  }
  await S.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    T
  ), await S.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    T
  ), await S.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    T
  ), S.App.onGraphChanged(() => {
    e.value && g();
  });
});
export {
  en as run
};
