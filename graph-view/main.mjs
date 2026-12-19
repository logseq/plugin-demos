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
const Vt = /* @__PURE__ */ new Set([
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
  function i(c) {
    const b = L(c);
    return n += b, (b > 32768 || n > 65536) && o("Resource_limit"), c;
  }
  function s(c, b) {
    if ((++t > 4096 || b > 16 || (n += 16) > 65536) && o("Resource_limit"), c === null) return null;
    if (typeof c == "boolean") return c;
    if (typeof c == "string") return i(c);
    if (typeof c == "number")
      return Number.isFinite(c) || o("Invalid_request"), c;
    (typeof c != "object" || r.has(c)) && o("Invalid_request");
    const x = Array.isArray(c), P = Object.getPrototypeOf(c);
    (x ? P !== Array.prototype : P !== Object.prototype && P !== null) && o("Invalid_request"), r.add(c);
    try {
      const w = Object.getOwnPropertyDescriptors(c);
      if (Reflect.ownKeys(w).some((O) => typeof O != "string") && o("Invalid_request"), x)
        return c.length > 4096 && o("Resource_limit"), Object.keys(w).length !== c.length + 1 && o("Invalid_request"), Array.from({ length: c.length }, (O, S) => {
          const F = w[String(S)];
          return (!F || !("value" in F)) && o("Invalid_request"), s(F.value, b + 1);
        });
      const M = /* @__PURE__ */ Object.create(null);
      for (const O of Object.keys(w)) {
        const S = w[O];
        "value" in S || o("Invalid_request"), S.value !== void 0 && (M[i(O)] = s(S.value, b + 1));
      }
      return M;
    } finally {
      r.delete(c);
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
function Wt(e) {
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
function Gt(e) {
  const t = k(e);
  (!t || typeof t != "object" || Array.isArray(t)) && o("Invalid_request");
  for (const [n, r] of Object.entries(t))
    (n === "uuid" || n === "customUUID") && o("Unsupported"), (!["before", "sibling", "keepUUID"].includes(n) || typeof r != "boolean") && o("Invalid_request"), n === "keepUUID" && r && o("Unsupported");
  return { before: t.before === !0, sibling: t.sibling === !0 };
}
function Ft(e) {
  const t = k(e);
  let n = 0, r = 0;
  const i = (s) => {
    ++n > 32 && o("Resource_limit"), (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
    for (const b of Object.keys(s))
      (b === "uuid" || b === "customUUID") && o("Unsupported"), ["content", "properties", "children"].includes(b) || o("Invalid_request");
    typeof s.content != "string" && o("Invalid_request");
    const c = ke(
      "properties" in s ? s.properties : {}
    );
    return r += Object.keys(c).length, r > 32 && o("Resource_limit"), "children" in s && !Array.isArray(s.children) && o("Invalid_request"), {
      content: te(s.content),
      properties: c,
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
function Xt(e, t, n = !1) {
  if (e === void 0) return;
  const r = k(e);
  (!r || typeof r != "object" || Array.isArray(r)) && o("Invalid_request");
  for (const [i, s] of Object.entries(r))
    t.includes(i) || o("Invalid_request"), n && typeof s != "boolean" && o("Invalid_request"), (!n || s !== !1) && o("Unsupported");
}
function Yt(e) {
  const t = e.grantedCapabilities;
  return Array.isArray(t) || o("Unsupported"), (typeof e.id != "string" || e.runtime !== "quickjs" || t.length > dt.length || t.some((n) => !dt.includes(n)) || new Set(t).size !== t.length) && o("Invalid_request"), G({
    id: e.id,
    runtime: e.runtime,
    grantedCapabilities: Object.freeze([...t])
  });
}
let de = null, ye = null, Fe = !1, ge = !1;
const he = /* @__PURE__ */ new Set(), Xe = [], _e = [];
let Ye = 0;
function Je(e) {
  return he.add(e), Promise.prototype.then.call(
    e,
    () => he.delete(e),
    () => he.delete(e)
  ), e;
}
class Kt extends Promise {
  then(t, n) {
    return Je(super.then(t, n));
  }
}
function g(e) {
  if (!de) return Promise.reject(new J("Invalid_request"));
  const t = e(de).catch((n) => {
    throw typeof n == "string" && Vt.has(n) ? new J(n) : n;
  });
  return Je(t);
}
function Zt(e) {
  return e !== void 0 && typeof e != "function" ? Promise.reject(new J("Unsupported")) : Fe ? e === void 0 ? Promise.resolve() : Promise.reject(new J("Unsupported")) : new Kt(
    (t, n) => Xe.push({ callback: e, resolve: t, reject: n })
  );
}
const Qt = 32, Jt = 8192, en = 2048;
let ue = 0;
function tn(e) {
  if (e instanceof Error) {
    const t = Object.getOwnPropertyDescriptor(e, "message");
    return !t || !("value" in t) || typeof t.value != "string" ? "Error" : t.value;
  }
  if (typeof e == "string") return e;
  try {
    return JSON.stringify(k(e));
  } catch (t) {
    if (t instanceof J) return `<${t.code}>`;
    throw t;
  }
}
function nn(e, t) {
  let n = 0, r = "";
  for (const i of e) {
    const s = i.codePointAt(0);
    if (s >= 55296 && s <= 57343) continue;
    const c = s < 128 ? 1 : s < 2048 ? 2 : s < 65536 ? 3 : 4;
    if (n + c > t) break;
    r += i, n += c;
  }
  return r;
}
function re(e, t) {
  if (_e.length >= Qt) {
    ue++;
    return;
  }
  const n = nn(
    t.map(tn).join(" "),
    en
  ), r = L(n);
  if (Ye + r > Jt) {
    ue++;
    return;
  }
  Ye += r, _e.push({ level: e, text: n });
}
function yt(e, ...t) {
  (typeof e != "string" || !e.length) && o("Invalid_request");
  const n = k({ query: e, inputs: t });
  return g(
    (r) => r.datascriptQuery(n.query, n.inputs)
  );
}
function rn(e) {
  const t = k(e);
  (!t || typeof t.text != "string" || !t.text.length) && o("Invalid_request");
  for (const n of Object.keys(t)) n !== "text" && o("Unsupported");
  return g((n) => n.querySimple(t));
}
const et = /* @__PURE__ */ new Map(), ze = /* @__PURE__ */ new Map(), Be = /* @__PURE__ */ new Map();
function on(e) {
  let t = "";
  for (const n of e) t += `${n.length}:${n}`;
  return t;
}
function sn(e) {
  return g(
    (t) => t.allocateCallback(
      (n, r) => Pe(n, async () => (await e(r ?? null), []))
    )
  ).then((t) => ((!t || typeof t != "object" || typeof t.slot != "number" || !Number.isInteger(t.slot) || t.slot < 1) && o("Invalid_request"), t.slot));
}
function an(e, t, n) {
  const r = on(e);
  n.set(r, t);
  let i = ze.get(r);
  return i || (i = sn((s) => {
    const c = et.get(r);
    if (c) return c(s);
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
function cn(e, t) {
  const n = Be.get(e), r = [];
  for (const i of t.keys())
    if (!n || !n.has(i)) {
      const s = xt(i);
      s && r.push(s);
    }
  jt(r);
}
function ln(e, t) {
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
    return { slot: await an(n, e, r) };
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
    for (const c of Object.keys(e)) {
      L(c) > 128 && o("Resource_limit");
      const b = e[c];
      b !== void 0 && (s[c] = await Re(b, t + 1, [...n, c], r));
    }
    return s;
  }
  o("Invalid_request");
}
const tt = /* @__PURE__ */ new Map();
let Ke = !1, Ze = !1, Qe = !1;
function Ct() {
  if (tt.size !== 0) {
    if (!de) {
      Qe = !0;
      return;
    }
    Ze = !0, !Ke && (Ke = !0, Je(Promise.resolve().then(un)));
  }
}
async function nt(e, t) {
  const n = /* @__PURE__ */ new Map();
  try {
    const r = await Re(await t(), 0, [e], n);
    await g((i) => i.setUiTree(e, r)), ln(e, n);
  } catch (r) {
    throw cn(e, n), r;
  }
}
async function un() {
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
function fn(e) {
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
function Ve(e) {
  return (typeof e != "string" || !/^[a-zA-Z0-9_.-]+$/.test(e)) && o("Invalid_request"), L(e) > 64 && o("Resource_limit"), e;
}
function E(e, t) {
  for (const n of Object.keys(e))
    t.includes(n) || o("Invalid_request");
}
function q(e, t) {
  return Object.freeze({ type: e, ...t });
}
const y = G({
  text(e) {
    return typeof e == "string" ? q("text", { content: e }) : (E(e, ["content", "size", "weight", "lineHeight", "color", "mono", "align"]), q("text", e));
  },
  button(e) {
    return E(e, ["label", "onPress", "variant", "icon", "children"]), typeof e.onPress != "function" && o("Invalid_request"), typeof e.variant == "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(e.variant) && o("Invalid_request"), q("button", e);
  },
  input(e) {
    return E(e, ["value", "placeholder", "onChange", "onSubmit"]), typeof e.onChange != "function" && o("Invalid_request"), q("text-input", e);
  },
  checkbox(e) {
    return E(e, ["checked", "label", "onToggle"]), typeof e.onToggle != "function" && o("Invalid_request"), q("checkbox", e);
  },
  link(e) {
    return E(e, ["label", "url"]), q("link", e);
  },
  column(e, t) {
    return Array.isArray(e) ? q("column", { children: e }) : (E(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "children"]), q("column", { ...e, children: t ?? e.children }));
  },
  row(e, t) {
    return Array.isArray(e) ? q("row", { children: e }) : (E(e, ["gap", "padding", "paddingHorizontal", "paddingVertical", "main", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "widthViewport", "heightViewport", "shrink", "flexWrap", "children"]), e && typeof e == "object" && "flexWrap" in e && typeof e.flexWrap != "boolean" && !Ie.has(e.flexWrap) && o("Invalid_request"), q("row", { ...e, children: t ?? e.children }));
  },
  grid(e, t) {
    if (Array.isArray(e)) return q("grid", { columns: 1, children: e });
    E(e, ["columns", "gap", "padding", "children"]);
    const n = e.columns;
    return typeof n != "number" && !(n !== null && typeof n == "object" && Ie.has(n)) && o("Invalid_request"), q("grid", { ...e, children: t ?? e.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(e) {
    return E(e, ["diameter", "fill", "stroke", "strokeWidth"]), q("circle", e);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(e) {
    return E(e, ["value", "label", "onChange"]), typeof e.onChange != "function" && o("Invalid_request"), q("slider", e);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(e, t) {
    return Array.isArray(e) ? q("overlay", { children: e }) : (E(e, ["alignment", "children"]), q("overlay", { ...e, children: t ?? e.children }));
  },
  align(e) {
    return E(e, ["alignment", "child"]), q("align", e);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(e) {
    return E(e, ["child", "opacity", "onHover"]), typeof e.onHover != "function" && o("Invalid_request"), q("hoverable", e);
  },
  scroll(e, t) {
    return t !== void 0 && t !== "vertical" && t !== "horizontal" && !(t !== null && typeof t == "object" && Ie.has(t)) && o("Invalid_request"), q("scroll", t === void 0 ? { child: e } : { child: e, orientation: t });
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
    return Array.isArray(e) ? q("canvas", { children: e }) : (E(e, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "cursor", "onPointer", "onWheel", "onViewport", "onMeasure"]), (e.onViewport !== void 0 && typeof e.onViewport != "function" || e.onPointer !== void 0 && typeof e.onPointer != "function" || e.onWheel !== void 0 && typeof e.onWheel != "function" || e.onMeasure !== void 0 && typeof e.onMeasure != "function" || e.panEnabled !== void 0 && typeof e.panEnabled != "boolean" || /* state refs unwrap at serialization time, so only validate plain
    strings here; resolved values are still validated host-side */
    typeof e.cursor == "string" && e.cursor !== "pencil") && o("Invalid_request"), q("canvas", {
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
    return E(e, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"]), q("image", e);
  },
  /* embedded remote audio/video playback. The host owns the platform
     player, controls and codec fallback; plugins supply only the media
     kind, URL and logical dimensions. */
  media(e) {
    return E(e, ["kind", "url", "width", "height"]), e.kind !== "audio" && e.kind !== "video" && o("Invalid_request"), q("media", e);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(e) {
    return E(e, ["tex", "display", "color", "fontSize"]), q("math", e);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(e) {
    return Array.isArray(e) ? q("rich-text", { runs: e }) : (E(e, ["runs"]), q("rich-text", e));
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(e) {
    return E(e, ["key", "group", "child"]), q("drop-target", e);
  },
  dragSource(e) {
    E(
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
    return E(e, ["uuid", "editable"]), q("block", e);
  }
});
function Se(e, t, n) {
  if (!ge) return Promise.reject(new J("Unsupported"));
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
      (c, b) => Pe(c, async () => (await n(b), []))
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
        for (const c of we[e]) await c(s);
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
const dn = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], gn = /* @__PURE__ */ new Set([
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
  dn.includes(i) || o("Invalid_request");
  const s = /* @__PURE__ */ Object.create(null);
  if (n.headers !== void 0) {
    (!n.headers || typeof n.headers != "object" || Array.isArray(n.headers)) && o("Invalid_request");
    const b = Object.entries(n.headers);
    b.length > 32 && o("Resource_limit");
    const x = /* @__PURE__ */ new Set();
    for (const [P, w] of b) {
      (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(P) || L(P) > 64 || typeof w != "string" || /[\u0000-\u001f\u007f]/.test(w)) && o("Invalid_request"), L(w) > 2048 && o("Resource_limit");
      const M = P.toLowerCase();
      (gn.has(M) || x.has(M)) && o("Invalid_request"), x.add(M), s[P] = w;
    }
  }
  n.body !== void 0 && (typeof n.body != "string" && o("Invalid_request"), L(n.body) > 24 * 1024 && o("Resource_limit"));
  const c = { url: n.url, method: i, headers: s };
  return typeof n.body == "string" && (c.body = n.body), k(c);
}
function hn(e) {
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
async function pn(e) {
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
function bn() {
  if (!be) {
    const e = ne(
      "network",
      (t) => pn(t)
    );
    be = e, e.catch(() => {
      be === e && (be = null);
    });
  }
  return be;
}
function mn(e, t) {
  const n = k(t), r = ["key", "title", "width", "height", "chrome"];
  (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some((s) => !r.includes(s)) || typeof n.key != "string" || typeof n.title != "string" || !/^[a-zA-Z0-9_.-]+$/.test(n.key) || !n.title.length || n.width !== void 0 && (typeof n.width != "number" || n.width <= 0 || n.width > 1) || n.height !== void 0 && (typeof n.height != "number" || n.height <= 0 || n.height > 1) || n.chrome !== void 0 && n.chrome !== "framed" && n.chrome !== "frameless") && o("Invalid_request"), (L(n.key) > 64 || L(n.title) > 128) && o("Resource_limit");
  const i = { key: n.key, title: n.title, kind: e };
  return typeof n.width == "number" && (i.width = n.width), typeof n.height == "number" && (i.height = n.height), typeof n.chrome == "string" && (i.chrome = n.chrome), i;
}
async function We(e, t, n) {
  n !== void 0 && typeof n != "function" && o("Invalid_request");
  const r = mn(e, t), i = r.key;
  await g((s) => s.registerSurface(r)), n !== void 0 && (await nt(i, n), tt.set(i, n));
}
function T(e, ...t) {
  const n = k([e, ...t]);
  return g((r) => r.graphSchema(n));
}
const Oe = /* @__PURE__ */ new Set();
function vt(e) {
  typeof e != "function" && o("Invalid_request"), (!ye?.grantedCapabilities.includes("graph_read") || !ye.grantedCapabilities.includes("db_query")) && o("Permission_denied"), we.db.length || ne("db", async (n) => {
    for (const r of [...Oe])
      Oe.has(r) && await r(n);
  });
  const t = (n) => e(n);
  return Oe.add(t), () => {
    Oe.delete(t);
  };
}
const C = G({
  ready: Zt,
  get baseInfo() {
    return ye || o("Invalid_request"), ye;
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
      const r = v(e), i = Ft(t), s = Gt(n);
      return g((c) => c.insertBatchBlock(r, i, s));
    },
    prependBlockInPage(e, t, n = {}) {
      const r = v(e), i = te(t), s = ht(n);
      return g(
        (c) => c.insertPageBlock(r, i, "prepend", s)
      );
    },
    appendBlockInPage(e, t, n = {}) {
      const r = v(e), i = te(t), s = ht(n);
      return g(
        (c) => c.insertPageBlock(r, i, "append", s)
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
      const { properties: c = {}, ...b } = s, x = ke(c), P = Le(b);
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
      const n = v(e), r = Wt(t);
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
        ([c, b]) => !["before", "children"].includes(c) || typeof b != "boolean"
      ) || s.before && s.children) && o("Invalid_request"), g((c) => c.moveBlock(r, i, s));
    },
    createPage(e, t, n = {}) {
      const r = te(e), i = k(n);
      if (r.trim() || o("Invalid_request"), t !== void 0) {
        const s = k(t);
        (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request"), Object.keys(s).length && o("Unsupported");
      }
      (!i || typeof i != "object" || Array.isArray(i)) && o("Invalid_request");
      for (const [s, c] of Object.entries(i))
        s === "customUUID" ? (typeof c != "string" && o("Invalid_request"), Le({ customUUID: c })) : s === "redirect" ? c !== !1 && o("Unsupported") : ["journal", "class", "schema"].includes(s) ? o("Unsupported") : o("Invalid_request");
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
      return g((c) => c.insertBlock(r, i, s));
    },
    updateBlock(e, t, n = {}) {
      const r = v(e), i = te(t), s = k(n);
      (!s || typeof s != "object" || Array.isArray(s)) && o("Invalid_request");
      for (const b of Object.keys(s))
        b === "schema" && o("Unsupported"), b !== "properties" && o("Invalid_request");
      const c = "properties" in s ? s.properties : {};
      (!c || typeof c != "object" || Array.isArray(c)) && o("Invalid_request"), Object.keys(c).length > 32 && o("Resource_limit");
      for (const [b, x] of Object.entries(c))
        ve(b), x !== null && !["string", "number", "boolean"].includes(typeof x) && o("Unsupported");
      return g(
        (b) => b.updateBlock(
          r,
          i,
          c
        )
      );
    },
    upsertBlockProperty(e, t, n, r) {
      const i = v(e), s = ve(t), c = k(n);
      if (c === null && o("Invalid_request"), Array.isArray(c) || r?.reset || r?.entityId) {
        const b = k(r ?? {});
        for (const [x, P] of Object.entries(b))
          (!["reset", "entityId"].includes(x) || typeof P != "boolean") && o("Invalid_request");
        return T(
          "assignProperty",
          i,
          s,
          Array.isArray(c) ? c : [c],
          b.reset ?? !1,
          b.entityId ?? !1
        );
      }
      return typeof c != "string" && typeof c != "number" && typeof c != "boolean" && o("Unsupported"), Xt(r, ["reset", "entityId"], !0), g((b) => b.upsertBlockProperty(i, s, c));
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
      return Se("block-context-menu", e, t);
    }
  }),
  DB: G({
    onChanged: vt,
    onBlockChanged(e, t) {
      return (typeof e != "string" || !e || typeof t != "function") && o("Invalid_request"), vt(({ blocks: n, txData: r, txMeta: i }) => {
        const s = n.find((c) => c.uuid === e);
        if (s) return t(s, r, i);
      });
    },
    q: yt,
    datascriptQuery: yt,
    querySimple: rn
  }),
  state: fn,
  ui: y,
  useSettingsSchema(e) {
    if (!ge) return Promise.reject(new J("Unsupported"));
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
      return hn(await g((n) => n.networkFetch(t)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(e, t = {}) {
      const n = mt(e), r = yn(t);
      await bn();
      const i = k(await g((c) => c.networkFetchStream(n)));
      (!i || typeof i != "object" || Array.isArray(i) || typeof i.streamId != "number" || !Number.isInteger(
        i.streamId
      )) && o("Invalid_request");
      const s = i.streamId;
      return Ae.set(s, r), G({
        streamId: s,
        async cancel() {
          Ae.delete(s), await g((c) => c.networkCancelStream(s));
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
      const i = await g((c) => c.showToast(e, r)), s = k(i);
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
      return Se("toolbar", e, t);
    },
    registerShortcut(e, t) {
      return Se("shortcut", e, t);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(e, t) {
      return Se("command-palette", e, t);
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
      if (!ge) return Promise.reject(new J("Unsupported"));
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
            const c = await t();
            return k(c), c;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: C });
Object.defineProperty(globalThis, "console", {
  value: G({
    log: (...e) => re("info", e),
    info: (...e) => re("info", e),
    warn: (...e) => re("warn", e),
    error: (...e) => re("error", e),
    debug: (...e) => re("debug", e)
  })
});
async function St() {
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
  de && o("Invalid_request"), de = e;
  try {
    const n = await t();
    return Qe && (Qe = !1, Ct()), await St(), n;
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
      _e.length = 0, Ye = 0, ue = 0, de = null;
    }
  }
}
async function Sn(e) {
  if (ge && o("Invalid_request"), Fe) return [];
  ge = !0;
  try {
    return await Pe(e, async () => {
      ye = Yt(await g((n) => n.getPluginInfo())), Fe = !0;
      const t = [];
      for (const n of Xe.splice(0))
        t.push(
          Promise.resolve().then(() => {
            const r = n.callback?.(ye);
            return n.resolve(), r;
          }).then(
            () => n.resolve(),
            (r) => {
              throw n.reject(r), r;
            }
          )
        );
      return await Promise.all(t), await St(), [];
    });
  } catch (t) {
    for (const n of Xe.splice(0))
      n.reject(t);
    throw t;
  } finally {
    ge = !1;
  }
}
const fe = 96, qe = 180, vn = 24, wn = 80, kn = 240, wt = 80, _n = 1120, In = 680, ce = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, An = "#33415566", Ee = "#7dd3fc", qn = "#22d3ee", kt = "#c4b5fd", _t = "#fbbf24", It = "#f472b6", Te = "#e2e8f0", me = "#94a3b8", At = "#020617", Me = "#0f172acc", Ge = "#33415580";
function le(e) {
  return typeof e == "string" ? e : "";
}
function qt(e, t = 28) {
  const n = Array.from(e);
  return n.length > t ? `${n.slice(0, t - 1).join("")}…` : e;
}
function Pn(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n += 1)
    t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
  return t >>> 0;
}
function xn(e) {
  let t = e || 1;
  return () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);
}
function Ue(e, t) {
  return e < t ? `${e}->${t}` : `${t}->${e}`;
}
function jn(e, t, n, r) {
  const i = e.length, s = xn(Pn(e.join("|"))), c = /* @__PURE__ */ new Map();
  e.forEach((_, V) => c.set(_, V));
  const b = [...e].sort((_, V) => (t[V] ?? 0) - (t[_] ?? 0) || _.localeCompare(V)), x = r && c.has(r) ? r : "", P = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, i))))), w = b.filter((_) => _ !== x).slice(0, P), M = new Set(w), O = /* @__PURE__ */ new Map();
  w.forEach((_, V) => {
    O.set(_, Math.PI * 2 * V / Math.max(1, w.length) - Math.PI / 2);
  });
  const S = /* @__PURE__ */ new Map();
  for (const _ of n)
    S.has(_.source) || S.set(_.source, []), S.has(_.target) || S.set(_.target, []), S.get(_.source).push(_.target), S.get(_.target).push(_.source);
  const F = 150 + Math.sqrt(i) * 10, oe = 285 + Math.sqrt(i) * 15;
  return e.map((_, V) => {
    let D = 0, Z = 0;
    if (_ !== x)
      if (M.has(_)) {
        const K = O.get(_) ?? 0;
        D = Math.cos(K) * F, Z = Math.sin(K) * F;
      } else {
        const K = S.get(_) ?? [];
        let m = "", A = -1;
        for (const Q of K) {
          const pe = t[Q] ?? 0;
          O.has(Q) && pe > A && (m = Q, A = pe);
        }
        const N = m ? O.get(m) ?? 0 : Math.PI * 2 * (V * 0.61803398875 % 1), z = (s() - 0.5) * (m ? 0.42 : 0.18), X = (s() - 0.5) * 72, $e = Math.min(46, Math.sqrt(Math.max(0, t[_] ?? 0)) * 9), xe = oe + X - $e, je = N + z;
        D = Math.cos(je) * xe, Z = Math.sin(je) * xe;
      }
    return {
      id: _,
      title: _,
      degree: t[_] ?? 0,
      x: D,
      y: Z,
      radius: 5 + Math.min(10, Math.sqrt(t[_] ?? 0) * 2.2)
    };
  });
}
function Cn(e, t, n, r, i, s, c, b = 0) {
  const x = {}, P = {}, w = /* @__PURE__ */ new Map();
  for (const [m, A, N, z] of e) {
    if (!A || !z || A === z) continue;
    x[A] = m || A, x[z] = N || z;
    const X = Ue(A, z);
    w.has(X) || (w.set(X, { id: X, source: A, target: z }), P[A] = (P[A] ?? 0) + 1, P[z] = (P[z] ?? 0) + 1);
  }
  if (t && !x[t] && (x[t] = n, P[t] = P[t] ?? 0), c)
    for (const [m, A] of c) P[m] = A;
  const M = [...w.values()], O = /* @__PURE__ */ new Map();
  for (const m of M)
    O.has(m.source) || O.set(m.source, []), O.has(m.target) || O.set(m.target, []), O.get(m.source).push(m.target), O.get(m.target).push(m.source);
  let S = /* @__PURE__ */ new Set();
  if (r === "local") {
    S.add(t);
    let m = [t];
    for (let A = 0; A < i; A += 1) {
      const N = [];
      for (const z of m)
        for (const X of O.get(z) ?? [])
          S.has(X) || (S.add(X), N.push(X));
      m = N;
    }
  } else
    for (const m of Object.keys(x)) S.add(m);
  const F = s.trim().toLowerCase();
  if (F) {
    const m = /* @__PURE__ */ new Set();
    for (const A of S)
      if ((x[A] ?? "").toLowerCase().includes(F)) {
        m.add(A);
        for (const N of O.get(A) ?? []) m.add(N);
      }
    S = m;
  }
  const oe = S.size;
  let _ = [...S];
  _.length > fe && (_.sort((m, A) => m === t ? -1 : A === t ? 1 : (P[A] ?? 0) - (P[m] ?? 0) || (x[m] ?? "").localeCompare(x[A] ?? "")), _ = _.slice(0, fe));
  const V = new Set(_);
  let D = M.filter((m) => V.has(m.source) && V.has(m.target));
  const Z = D.length;
  if (D.length > qe) {
    const m = /* @__PURE__ */ new Map();
    D.forEach((A, N) => {
      m.set(A.id, (P[A.source] ?? 0) + (P[A.target] ?? 0) - N * 1e-4);
    }), D.sort((A, N) => (m.get(N.id) ?? 0) - (m.get(A.id) ?? 0)), D = D.slice(0, qe);
  }
  const K = jn(_, P, D, t);
  for (const m of K) m.title = x[m.id] ?? m.id;
  return {
    nodes: K,
    edges: D,
    centerId: t,
    totalNodes: Math.max(oe, b),
    totalEdges: Z,
    truncated: oe > K.length || Z > D.length,
    mode: r,
    depth: i,
    query: s
  };
}
C.ready(async () => {
  const e = C.state(null), t = C.state(!1), n = C.state(""), r = C.state("local"), i = C.state(1), s = C.state(""), c = C.state(null), b = C.state(null), x = C.state(1), P = C.state(0), w = { offsetX: 180, offsetY: 80, scale: 1 }, M = { width: _n, height: In };
  let O = null, S = null;
  async function F() {
    try {
      const a = (await C.App.getHostInfo())?.viewport;
      typeof a?.width == "number" && a.width > 0 && (M.width = a.width), typeof a?.height == "number" && a.height > 0 && (M.height = a.height);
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
  function _(u) {
    let a = "";
    for (const f of u)
      f === "\\" || f === '"' ? a += `\\${f}` : f === `
` ? a += "\\n" : f === "\r" ? a += "\\r" : f === "	" ? a += "\\t" : a += f;
    return `"${a}"`;
  }
  function V(u) {
    let a = [""];
    for (const f of u) {
      const l = f.toLowerCase(), d = f.toUpperCase();
      f.codePointAt(0) > 127 && l !== d && a.length * 2 <= 16 ? a = [
        ...a.map((I) => I + l),
        ...a.map((I) => I + d)
      ] : a = a.map((I) => I + l);
    }
    return [...new Set(a)];
  }
  function D(u) {
    const a = u.trim().toLowerCase();
    return a ? `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${V(a).flatMap((d) => {
      const h = _(d);
      return [
        `[(clojure.string/includes? ?slow ${h})]`,
        `[(clojure.string/includes? ?tlow ${h})]`
      ];
    }).join(`
        `)})` : "";
  }
  const Z = 160;
  function K(u, a, f) {
    const l = [...new Set(u.filter(($) => ce.test($)))];
    if (!l.length) return null;
    const d = l.map(($) => `#uuid "${$}"`).join(" "), h = a === "both" ? `[(contains? ?ids ?su)]
        [(contains? ?ids ?tu)]` : `(or-join [?su ?tu ?ids]
        [(contains? ?ids ?su)]
        [(contains? ?ids ?tu)])`, I = f ? `[(tuple #uuid "${f[0]}" #uuid "${f[1]}") ?floor]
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
      ${I}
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
    const f = /* @__PURE__ */ new Set(), l = [];
    for (const [d, h] of a) {
      if (d === h) continue;
      const I = Ue(d, h);
      f.has(I) || (f.add(I), l.push([d, h]));
    }
    return l;
  }
  async function N(u) {
    return A(await C.DB.q(u));
  }
  async function z(u, a) {
    let f = [], l;
    for (; ; ) {
      const d = K(u, a, l);
      if (!d) return f;
      const h = [];
      if (m(await C.DB.q(d), h), !h.length) return f;
      if (l = h[h.length - 1], f = X(f, h), h.length < Z || f.length >= qe) return f.slice(0, qe);
    }
  }
  function X(...u) {
    const a = /* @__PURE__ */ new Set(), f = [];
    for (const l of u)
      for (const d of l) {
        const h = Ue(d[0], d[1]);
        a.has(h) || (a.add(h), f.push(d));
      }
    return f;
  }
  function $e(u) {
    const a = [...new Set(u.filter((l) => ce.test(l)))];
    return a.length ? `[:find ?title ?uuid
      :where
      [?page :block/title ?title]
      [?page :block/uuid ?uuid]
      [(ground #{${a.map((l) => `#uuid "${l}"`).join(" ")}}) ?ids]
      [(contains? ?ids ?uuid)]]` : null;
  }
  function xe(u) {
    return (Array.isArray(u) ? u : []).filter(
      (a) => Array.isArray(a) && a.length >= 2 && typeof a[0] == "string" && typeof a[1] == "string"
    );
  }
  async function je(u) {
    const a = /* @__PURE__ */ new Map(), f = [...new Set(u.filter((l) => ce.test(l)))];
    for (let l = 0; l < f.length; l += wt) {
      const d = $e(f.slice(l, l + wt));
      if (d)
        for (const [h, I] of xe(await C.DB.q(d))) a.set(I, h || I);
    }
    return a;
  }
  async function Q(u, a = []) {
    const f = new Set(a);
    for (const [d, h] of u)
      f.add(d), f.add(h);
    const l = await je([...f]);
    return u.map(([d, h]) => [
      l.get(d) || d,
      d,
      l.get(h) || h,
      h
    ]);
  }
  function pe(...u) {
    const a = /* @__PURE__ */ new Set(), f = [];
    for (const l of u)
      for (const d of l) {
        const h = Ue(d[1], d[3]);
        a.has(h) || (a.add(h), f.push(d));
      }
    return f;
  }
  function Ot(u, a) {
    const f = /* @__PURE__ */ new Map();
    for (const l of u)
      l[1] === a && l[3] !== a ? f.set(l[3], l[2] || l[3]) : l[3] === a && l[1] !== a && f.set(l[1], l[0] || l[1]);
    return [...f.entries()].map(([l, d]) => ({ id: l, title: d })).sort((l, d) => l.title.localeCompare(d.title) || l.id.localeCompare(d.id));
  }
  function Et(u, a, f) {
    const l = /* @__PURE__ */ new Map();
    for (const d of u)
      l.set(d[1], (l.get(d[1]) ?? 0) + 1), l.set(d[3], (l.get(d[3]) ?? 0) + 1);
    return [...l.keys()].sort((d, h) => d === a ? -1 : h === a ? 1 : (l.get(h) ?? 0) - (l.get(d) ?? 0) || (f.get(d) ?? d).localeCompare(f.get(h) ?? h) || d.localeCompare(h));
  }
  async function Tt(u, a) {
    const f = await z([u], "either"), l = await Q(f, [u]);
    if (!l.length) return l;
    const d = Ot(l, u), h = [u, ...d.slice(0, fe - 1).map((H) => H.id)], I = await Q(await z(h, "both"));
    if (a === 1) return pe(l, I);
    const $ = [u, ...d.slice(0, wn).map((H) => H.id)], j = await Q(await z($, "either")), B = /* @__PURE__ */ new Map();
    for (const H of j)
      B.set(H[1], H[0] || H[1]), B.set(H[3], H[2] || H[3]);
    const Y = Et(j, u, B).slice(0, fe), W = await Q(await z(Y, "both"));
    return pe(l, j, W);
  }
  async function Mt(u, a) {
    let f = [];
    for (let j = 0; j < 2; j += 1)
      f = X(f, await N(oe(kn, D(a))));
    const l = /* @__PURE__ */ new Map();
    for (const [j, B] of f)
      l.set(j, (l.get(j) ?? 0) + 1), l.set(B, (l.get(B) ?? 0) + 1);
    const d = [...l.entries()].sort((j, B) => B[1] - j[1] || j[0].localeCompare(B[0])).slice(0, fe).map(([j]) => j);
    u && ce.test(u) && !d.includes(u) && (d.length >= fe ? d[d.length - 1] = u : d.push(u));
    const h = new Set(d), I = f.filter(([j, B]) => h.has(j) || h.has(B)).slice(0, qe);
    return { rows: await Q(I, d), degrees: l, scannedNodes: l.size };
  }
  async function ie() {
    if (!t.value) {
      t.value = !0, n.value = "";
      try {
        let u = await C.Editor.getCurrentPage();
        const a = u?.page?.id;
        a != null && (u = await C.Editor.getPage(a));
        const f = le(u?.uuid) || le(u?.name) || le(u?.title), l = le(u?.title) || le(u?.originalName) || le(u?.name) || "Current page", d = r.value === "global" ? await Mt(f, s.value) : null, h = d ? d.rows : await Tt(f, i.value), I = f || h[0]?.[1] || "";
        e.value = Cn(h, I, l, r.value, i.value, s.value, d?.degrees, d?.scannedNodes ?? 0), b.value = I || null, await F(), rt(!1);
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
    let f = 1 / 0, l = -1 / 0, d = 1 / 0, h = -1 / 0;
    for (const B of a.nodes)
      f = Math.min(f, B.x), l = Math.max(l, B.x), d = Math.min(d, B.y), h = Math.max(h, B.y);
    const I = Math.max(120, l - f + 260), $ = Math.max(120, h - d + 200), j = Math.max(0.25, Math.min(1.8, Math.min(M.width / I, M.height / $)));
    w.scale = j, w.offsetX = 70 + (M.width - I * j) / 2 - f * j, w.offsetY = 70 + (M.height - $ * j) / 2 - d * j, x.value = w.scale >= 1.15 ? 2 : w.scale >= 0.7 ? 1 : 0, u && (P.value += 1);
  }
  function Bt(u, a) {
    const f = e.value;
    if (!f) return null;
    let l = null, d = 1 / 0;
    for (const h of f.nodes) {
      const I = Math.hypot(h.x - u, h.y - a), $ = Math.max(12, h.radius + 5);
      I <= $ && I < d && (l = h, d = I);
    }
    return l;
  }
  function Rt(u) {
    const a = u;
    if (!a || typeof a.x != "number" || typeof a.y != "number") return;
    const f = Bt(a.x, a.y);
    if (a.type === "down") {
      O = { x: a.x, y: a.y, id: f?.id ?? null };
      return;
    }
    if (a.type === "move") {
      const l = f?.id ?? null;
      c.value !== l && (c.value = l);
      return;
    }
    if (a.type === "up" && O) {
      const l = Math.hypot(a.x - O.x, a.y - O.y), d = f?.id ?? null, h = O.id;
      if (O = null, l < 7 && d && d === h) {
        b.value = d;
        const I = Date.now();
        S?.id === d && I - S.at < 450 ? (S = null, C.UI.setPopupVisible("main", !1).then(
          () => C.App.navigate({ kind: "page", uuid: d })
        )) : S = { id: d, at: I };
      }
    }
  }
  function Ut(u) {
    const a = u;
    if (!a || typeof a.deltaY != "number") return;
    const f = w.scale, l = Math.min(3.2, Math.max(0.25, f * Math.exp(a.deltaY * 15e-4)));
    if (Math.abs(l - f) < 1e-4) return;
    const d = typeof a.x == "number" ? a.x : 0, h = typeof a.y == "number" ? a.y : 0, I = w.offsetX + d * f, $ = w.offsetY + h * f;
    w.scale = l, w.offsetX = I - d * l, w.offsetY = $ - h * l;
    const j = l >= 1.15 ? 2 : l >= 0.7 ? 1 : 0;
    x.value !== j ? x.value = j : P.value += 1;
  }
  await C.UI.popup({ key: "main", title: "Graph View", width: 1, height: 1, chrome: "frameless" }, () => {
    P.value;
    const u = e.value, a = [], f = /* @__PURE__ */ new Map();
    if (u) {
      for (const p of u.edges)
        f.has(p.source) || f.set(p.source, /* @__PURE__ */ new Set()), f.has(p.target) || f.set(p.target, /* @__PURE__ */ new Set()), f.get(p.source).add(p.target), f.get(p.target).add(p.source);
      const Y = new Map(u.nodes.map((p) => [p.id, p])), W = [], H = [];
      let ot = 0;
      const it = (p, R, U, se) => {
        p.length && (a.push(y.path({
          key: `${se}-batch-${ot}`,
          x: 0,
          y: 0,
          commands: [...p],
          stroke: R,
          strokeWidth: U
        })), p.length = 0, ot += 1);
      }, st = () => it(W, An, 1, "edge"), at = () => it(H, Ee, 2, "active-edge"), ee = c.value, ct = ee ? f.get(ee) ?? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set(), zt = new Set([...u.nodes].sort((p, R) => R.degree - p.degree || p.title.localeCompare(R.title)).slice(0, x.value >= 2 ? 18 : 10).map((p) => p.id));
      for (const p of u.edges) {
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
      const $t = ct.size <= vn;
      for (const p of u.nodes) {
        const R = p.id === u.centerId, U = p.id === ee || p.id === b.value, se = ee !== null && ct.has(p.id), lt = ee !== null && !U && !se, Ne = zt.has(p.id), Dt = R || U || se && $t || Ne, He = R ? _t : U ? Ee : se ? kt : Ne ? It : qn, Nt = lt ? "#64748b" : Te, Ce = Math.max(3, Math.round(p.radius * 2));
        if (R || U || Ne) {
          const ae = Ce + (U ? 12 : 8);
          a.push(y.positioned({
            key: `halo-${p.id}`,
            x: p.x - ae / 2,
            y: p.y - ae / 2,
            child: y.circle({ diameter: ae, fill: `${He}22`, stroke: `${He}44`, strokeWidth: 1 })
          }));
        }
        if (a.push(y.positioned({
          key: `node-${p.id}`,
          x: p.x - Ce / 2,
          y: p.y - Ce / 2,
          child: y.circle({
            diameter: Ce,
            fill: lt ? "#475569" : He,
            stroke: U ? "#f8fafc" : "#020617",
            strokeWidth: U ? 2 : 1
          })
        })), Dt) {
          const ae = qt(p.title, 24), ut = Math.max(34, Array.from(ae).length * 7 + 14), ft = u.nodes.find((Lt) => Lt.id === u.centerId), Ht = ft ? p.x > ft.x : !1;
          a.push(y.positioned({
            key: `label-${p.id}`,
            x: R ? p.x - ut / 2 : Ht ? p.x - p.radius - 10 - ut : p.x + p.radius + 10,
            y: R ? p.y + p.radius + 10 : p.y - 11,
            child: y.row({
              paddingHorizontal: 7,
              paddingVertical: 3,
              background: U ? "#0f172af2" : "#020617cc",
              borderColor: U ? `${Ee}88` : "#33415555",
              borderWidth: 1,
              cornerRadius: 8
            }, [y.text({ content: ae, size: R ? 13 : 11, weight: R || U ? 700 : 500, color: Nt, lineHeight: 15 })])
          }));
        }
      }
    }
    const l = u?.nodes.find((Y) => Y.id === b.value) ?? null, d = l ? f.get(l.id)?.size ?? 0 : 0, h = n.value || (u ? `${u.nodes.length} shown · ${u.edges.length} links · ${u.totalNodes} connected pages scanned${u.truncated ? " · ranked cap" : ""}` : t.value ? "Scanning graph relationships…" : "Open from a page to explore its local graph."), I = y.column({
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
    ]), $ = y.row({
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
      y.button({ label: "Fit", variant: "outline", onPress: () => void F().then(() => rt()) }),
      y.button({ label: "Close", variant: "ghost", onPress: () => void C.UI.setPopupVisible("main", !1) })
    ]), j = (Y, W) => y.row({ gap: 7, cross: "center" }, [
      y.circle({ diameter: 8, fill: Y }),
      y.text({ content: W, size: 11, color: me, lineHeight: 14 })
    ]), B = l ? y.column({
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
        y.text({ content: qt(l.title, 38), size: 15, weight: 700, color: Te, lineHeight: 19 }),
        y.text({ content: `${l.degree} references · ${d} visible neighbors`, size: 11, color: me, lineHeight: 14 })
      ]),
      y.row({ gap: 6, flexWrap: !0 }, [
        y.button({
          label: "Open page",
          variant: "primary",
          onPress: () => void C.UI.setPopupVisible("main", !1).then(
            () => C.App.navigate({ kind: "page", uuid: l.id })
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
      j(_t, "Current page"),
      j(It, "Highly connected hub"),
      j(kt, "Neighbor of focus"),
      y.text({ content: "Drag to pan · wheel to zoom · click an entity", size: 10, color: "#64748b", lineHeight: 13 })
    ]);
    return !u || u.nodes.length === 0 ? y.overlay([
      y.column({ background: At, heightViewport: 1 }, []),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [I]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [$]) }),
      y.align({ alignment: "center", child: y.column({ gap: 8, padding: 18, width: 360, cross: "center", background: Me, borderColor: Ge, borderWidth: 1, cornerRadius: 16, shadow: !0 }, [
        y.text({ content: t.value ? "Scanning relationships…" : "No connected entities in this scope", size: 15, weight: 700, color: Te, align: "center" }),
        y.text({ content: n.value || "Try Global mode, depth 2, or clear the title filter.", size: 12, color: n.value ? "#fca5a5" : me, align: "center", lineHeight: 16 })
      ]) })
    ]) : y.overlay([
      y.canvas({
        children: a,
        background: At,
        offsetX: w.offsetX,
        offsetY: w.offsetY,
        scale: w.scale,
        panEnabled: !0,
        onPointer: Rt,
        onWheel: Ut,
        onViewport: (Y) => {
          const W = Y;
          !W || typeof W.offsetX != "number" || (w.offsetX = W.offsetX, w.offsetY = W.offsetY ?? w.offsetY, w.scale = W.scale ?? w.scale);
        }
      }),
      y.align({ alignment: "top-leading", child: y.column({ padding: 16 }, [I]) }),
      y.align({ alignment: "top-trailing", child: y.column({ padding: 16 }, [$]) }),
      y.align({ alignment: "bottom-leading", child: y.column({ padding: 16 }, [B]) })
    ]);
  });
  async function De() {
    await C.UI.setPopupVisible("main", !0), await ie();
  }
  await C.App.registerToolbarItem(
    { key: "graph-view", label: "Open graph view", icon: "hierarchy" },
    De
  ), await C.App.registerShortcut(
    { key: "graph-view-open", label: "Open graph view", binding: "ctrl+alt+g" },
    De
  ), await C.App.registerCommandPalette(
    { key: "graph-view-palette", label: "Graph View: open graph explorer" },
    De
  ), C.App.onGraphChanged(() => {
    e.value && ie();
  });
});
export {
  Sn as run
};
