// ../../logseq-ux/libs/src/LSPlugin.quickjs.ts
var capabilityNames = [
  "editor_read",
  "editor_command",
  "graph_read",
  "db_query",
  "graph_write",
  "network"
];
var PluginError = class extends Error {
  constructor(code) {
    super(code);
    this.code = code;
    this.name = "PluginError";
  }
};
var errorCodes = /* @__PURE__ */ new Set([
  "Invalid_request",
  "Unsupported",
  "Permission_denied",
  "Stale_context",
  "Cancelled",
  "Resource_limit",
  "Runtime_failure"
]);
function failure(code) {
  throw new PluginError(code);
}
function bytes(text2) {
  let total = 0;
  for (const char of text2) {
    const code = char.codePointAt(0);
    if (code >= 55296 && code <= 57343) failure("Invalid_request");
    total += code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
  }
  return total;
}
function data(value) {
  let nodes = 0;
  let size = 0;
  const ancestors = /* @__PURE__ */ new Set();
  function string(text2) {
    const count = bytes(text2);
    size += count;
    if (count > 32768 || size > 65536) failure("Resource_limit");
    return text2;
  }
  function visit(item, depth) {
    if (++nodes > 4096 || depth > 16 || (size += 16) > 65536) {
      failure("Resource_limit");
    }
    if (item === null) return null;
    if (typeof item === "boolean") return item;
    if (typeof item === "string") return string(item);
    if (typeof item === "number") {
      if (!Number.isFinite(item)) failure("Invalid_request");
      return item;
    }
    if (typeof item !== "object" || ancestors.has(item))
      failure("Invalid_request");
    const array = Array.isArray(item);
    const prototype = Object.getPrototypeOf(item);
    if (array ? prototype !== Array.prototype : prototype !== Object.prototype && prototype !== null) {
      failure("Invalid_request");
    }
    ancestors.add(item);
    try {
      const descriptors = Object.getOwnPropertyDescriptors(item);
      if (Reflect.ownKeys(descriptors).some((key) => typeof key !== "string")) {
        failure("Invalid_request");
      }
      if (array) {
        if (item.length > 4096) failure("Resource_limit");
        if (Object.keys(descriptors).length !== item.length + 1)
          failure("Invalid_request");
        return Array.from({ length: item.length }, (_, index) => {
          const descriptor = descriptors[String(index)];
          if (!descriptor || !("value" in descriptor))
            failure("Invalid_request");
          return visit(descriptor.value, depth + 1);
        });
      }
      const result = /* @__PURE__ */ Object.create(null);
      for (const key of Object.keys(descriptors)) {
        const descriptor = descriptors[key];
        if (!("value" in descriptor)) failure("Invalid_request");
        result[string(key)] = visit(descriptor.value, depth + 1);
      }
      return result;
    } finally {
      ancestors.delete(item);
    }
  }
  return visit(value, 0);
}
function identity(value) {
  if (typeof value === "number") {
    if (!Number.isInteger(value) || value <= 0 || value > 2147483647)
      failure("Invalid_request");
    return value;
  }
  if (typeof value === "string") {
    data(value);
    if (!value.length) failure("Invalid_request");
    return value;
  }
  const copy = data(value);
  if (!copy || typeof copy !== "object" || Array.isArray(copy) || Object.keys(copy).length !== 1 || typeof copy.uuid !== "string") {
    failure("Invalid_request");
  }
  return { uuid: copy.uuid };
}
function options(value) {
  if (value === void 0) return false;
  const copy = data(value);
  if (!copy || typeof copy !== "object" || Array.isArray(copy) || Object.keys(copy).some((key) => key !== "includeChildren") || "includeChildren" in copy && typeof copy.includeChildren !== "boolean") {
    failure("Invalid_request");
  }
  return copy.includeChildren === true;
}
function propertyIdent(value) {
  if (typeof value !== "string") failure("Invalid_request");
  data(value);
  const key = value.startsWith(":") ? value.slice(1) : value;
  if (!/^[^\u0000-\u0020\u007f:/]+\/[^\u0000-\u0020\u007f:/]+$/u.test(key)) {
    failure("Invalid_request");
  }
  return key;
}
function surface(value) {
  return new Proxy(Object.freeze(value), {
    get(target, key, receiver) {
      if (key === "then") return void 0;
      if (typeof key === "string" && !Object.prototype.hasOwnProperty.call(target, key)) {
        failure("Unsupported");
      }
      return Reflect.get(target, key, receiver);
    }
  });
}
function headerSurface(headers) {
  return Object.freeze(Object.assign(/* @__PURE__ */ Object.create(null), headers));
}
function insertionOptions(value) {
  const copy = data(value === void 0 ? {} : value);
  if (!copy || typeof copy !== "object" || Array.isArray(copy))
    failure("Invalid_request");
  for (const [key, entry] of Object.entries(copy)) {
    if (["properties", "schema", "autoOrderedList"].includes(key))
      failure("Unsupported");
    if (key === "customUUID") {
      if (typeof entry !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        entry
      ))
        failure("Invalid_request");
    } else if (!["before", "sibling", "start", "end"].includes(key) || typeof entry !== "boolean") {
      failure("Invalid_request");
    }
  }
  if (copy.start && copy.end || (copy.before || copy.sibling) && (copy.start || copy.end))
    failure("Invalid_request");
  return copy;
}
function propertyValues(value, patch = false) {
  const copy = data(value);
  if (!copy || typeof copy !== "object" || Array.isArray(copy))
    failure("Invalid_request");
  const entries = Object.entries(copy);
  if (entries.length > 32) failure("Resource_limit");
  for (const [key, value2] of entries) {
    propertyKey(key);
    if (value2 === null) {
      if (!patch) failure("Invalid_request");
    } else if (typeof value2 !== "string" && typeof value2 !== "number" && typeof value2 !== "boolean") {
      failure("Unsupported");
    }
  }
  return Object.fromEntries(entries);
}
function batchOptions(value) {
  const copy = data(value);
  if (!copy || typeof copy !== "object" || Array.isArray(copy))
    failure("Invalid_request");
  for (const [key, value2] of Object.entries(copy)) {
    if (key === "uuid" || key === "customUUID") failure("Unsupported");
    if (!["before", "sibling", "keepUUID"].includes(key) || typeof value2 !== "boolean")
      failure("Invalid_request");
    if (key === "keepUUID" && value2) failure("Unsupported");
  }
  return { before: copy.before === true, sibling: copy.sibling === true };
}
function batchBlocks(value) {
  const copy = data(value);
  let count = 0, assignments = 0;
  const node = (value2) => {
    if (++count > 32) failure("Resource_limit");
    if (!value2 || typeof value2 !== "object" || Array.isArray(value2))
      failure("Invalid_request");
    for (const key of Object.keys(value2)) {
      if (key === "uuid" || key === "customUUID") failure("Unsupported");
      if (!["content", "properties", "children"].includes(key))
        failure("Invalid_request");
    }
    if (typeof value2.content !== "string") failure("Invalid_request");
    const properties = propertyValues(
      "properties" in value2 ? value2.properties : {}
    );
    assignments += Object.keys(properties).length;
    if (assignments > 32) failure("Resource_limit");
    if ("children" in value2 && !Array.isArray(value2.children))
      failure("Invalid_request");
    return {
      content: content(value2.content),
      properties,
      children: Array.isArray(value2.children) ? value2.children.map(node) : []
    };
  };
  return (Array.isArray(copy) ? copy : [copy]).map(node);
}
function pageInsertOptions(value) {
  const copy = data(value);
  if (!copy || typeof copy !== "object" || Array.isArray(copy) || Object.keys(copy).some((key) => key !== "properties"))
    failure("Invalid_request");
  return propertyValues("properties" in copy ? copy.properties : {});
}
function propertyKey(value) {
  if (typeof value !== "string" || !value.length || !/^[a-zA-Z0-9_-]+$/.test(value))
    failure("Invalid_request");
  if (bytes(value) > 64) failure("Resource_limit");
  return value;
}
function content(value) {
  if (typeof value !== "string") failure("Invalid_request");
  return data(value);
}
function emptyOptions(value, unsupported, flags = false) {
  if (value === void 0) return;
  const copy = data(value);
  if (!copy || typeof copy !== "object" || Array.isArray(copy))
    failure("Invalid_request");
  for (const [key, entry] of Object.entries(copy)) {
    if (!unsupported.includes(key)) failure("Invalid_request");
    if (flags && typeof entry !== "boolean") failure("Invalid_request");
    if (!flags || entry !== false) failure("Unsupported");
  }
}
function pluginInfo(value) {
  const grants = value.grantedCapabilities;
  if (!Array.isArray(grants)) failure("Unsupported");
  if (typeof value.id !== "string" || value.runtime !== "quickjs" || grants.length > capabilityNames.length || grants.some((capability) => !capabilityNames.includes(capability)) || new Set(grants).size !== grants.length) {
    failure("Invalid_request");
  }
  return surface({
    id: value.id,
    runtime: value.runtime,
    grantedCapabilities: Object.freeze([...grants])
  });
}
var activeHost = null;
var info = null;
var initialized = false;
var activating = false;
var pending = /* @__PURE__ */ new Set();
var registrations = [];
var diagnostics = [];
var diagnosticBytes = 0;
function track(task) {
  pending.add(task);
  void Promise.prototype.then.call(
    task,
    () => pending.delete(task),
    () => pending.delete(task)
  );
  return task;
}
var ReadyPromise = class extends Promise {
  then(fulfilled, rejected) {
    return track(super.then(fulfilled, rejected));
  }
};
function call(action) {
  if (!activeHost) return Promise.reject(new PluginError("Invalid_request"));
  const task = action(activeHost).catch((error) => {
    if (typeof error === "string" && errorCodes.has(error)) {
      throw new PluginError(error);
    }
    throw error;
  });
  return track(task);
}
function ready(callback) {
  if (callback !== void 0 && typeof callback !== "function") {
    return Promise.reject(new PluginError("Unsupported"));
  }
  if (initialized) {
    return callback === void 0 ? Promise.resolve() : Promise.reject(new PluginError("Unsupported"));
  }
  return new ReadyPromise(
    (resolve, reject) => registrations.push({ callback, resolve, reject })
  );
}
function diagnostic(level, values) {
  const text2 = values.map((value) => {
    if (value instanceof Error) {
      const message = Object.getOwnPropertyDescriptor(value, "message");
      if (!message) return "Error";
      if (!("value" in message) || typeof message.value !== "string")
        failure("Invalid_request");
      return message.value;
    }
    return typeof value === "string" ? value : JSON.stringify(data(value));
  }).join(" ");
  diagnosticBytes += bytes(text2);
  if (diagnosticBytes > 8192 || diagnostics.length >= 32)
    failure("Resource_limit");
  diagnostics.push({ level, text: text2 });
}
function datascriptQuery(query, ...inputs) {
  if (typeof query !== "string" || !query.length) failure("Invalid_request");
  const request = data({ query, inputs });
  return call(
    (host) => host.datascriptQuery(request.query, request.inputs)
  );
}
function querySimple(request) {
  const copy = data(request);
  if (!copy || typeof copy.text !== "string" || !copy.text.length) failure("Invalid_request");
  return call((host) => host.querySimple(copy));
}
var uiHandlers = /* @__PURE__ */ new Map();
var uiSlots = /* @__PURE__ */ new Map();
function allocateUiCallback(fn) {
  return call(
    (host) => host.allocateCallback(
      (current, args) => withHost(current, async () => {
        await fn(args == null ? null : args);
        return [];
      })
    )
  ).then((reply) => {
    if (!reply || typeof reply !== "object" || typeof reply.slot !== "number" || !Number.isInteger(reply.slot) || reply.slot < 1)
      failure("Invalid_request");
    return reply.slot;
  });
}
function slotFor(slotKey, fn, pending2) {
  pending2.set(slotKey, fn);
  let slot = uiSlots.get(slotKey);
  if (!slot) {
    slot = allocateUiCallback((args) => {
      const current = uiHandlers.get(slotKey);
      if (current) return current(args);
    });
    uiSlots.set(slotKey, slot);
  }
  return slot;
}
function commitHandlers(pending2) {
  for (const [key, fn] of pending2) uiHandlers.set(key, fn);
}
async function serializeUiTree(node, depth, path, pending2) {
  if (depth > 64) failure("Resource_limit");
  if (node !== null && typeof node === "object" && stateRefs.has(node))
    return await serializeUiTree(node.value, depth, path, pending2);
  if (typeof node === "function")
    return { slot: await slotFor(path.join("/"), node, pending2) };
  if (node === null || typeof node === "boolean") return node;
  if (typeof node === "string") {
    if (bytes(node) > 65536) failure("Resource_limit");
    return node;
  }
  if (typeof node === "number") {
    if (!Number.isFinite(node)) failure("Invalid_request");
    return node;
  }
  if (Array.isArray(node)) {
    if (node.length > 512) failure("Resource_limit");
    const out = [];
    for (let index = 0; index < node.length; index++)
      out.push(await serializeUiTree(node[index], depth + 1, [...path, String(index)], pending2));
    return out;
  }
  if (typeof node === "object") {
    const prototype = Object.getPrototypeOf(node);
    if (prototype !== Object.prototype && prototype !== null)
      failure("Invalid_request");
    const out = /* @__PURE__ */ Object.create(null);
    for (const key of Object.keys(node)) {
      if (bytes(key) > 128) failure("Resource_limit");
      out[key] = await serializeUiTree(
        node[key],
        depth + 1,
        [...path, key],
        pending2
      );
    }
    return out;
  }
  failure("Invalid_request");
}
var panelBindings = /* @__PURE__ */ new Map();
var renderQueued = false;
function scheduleRender() {
  if (renderQueued || panelBindings.size === 0) return;
  renderQueued = true;
  const task = Promise.resolve().then(async () => {
    renderQueued = false;
    for (const [key, view] of panelBindings) {
      try {
        const pending2 = /* @__PURE__ */ new Map();
        const tree = await serializeUiTree(await view(), 0, [key], pending2);
        await call((host) => host.setUiTree(key, tree));
        commitHandlers(pending2);
      } catch (error) {
        if (error instanceof PluginError && error.code === "Invalid_request") {
          return;
        }
        diagnostic("error", [
          error instanceof Error ? error : String(error)
        ]);
      }
    }
  });
  track(task);
}
var stateRefs = /* @__PURE__ */ new WeakSet();
function state(initial) {
  let current = initial;
  const ref = {
    get value() {
      return current;
    },
    set value(next) {
      if (Object.is(next, current)) return;
      current = next;
      scheduleRender();
    }
  };
  stateRefs.add(ref);
  return ref;
}
function surfaceKey(value) {
  if (typeof value !== "string" || !/^[a-zA-Z0-9_.-]+$/.test(value))
    failure("Invalid_request");
  if (bytes(value) > 64) failure("Resource_limit");
  return value;
}
function checkedKeys(props, allowed, kind) {
  for (const key of Object.keys(props)) {
    if (!allowed.includes(key)) failure("Invalid_request");
  }
  if (typeof kind !== "string") failure("Invalid_request");
}
function frozenNode(kind, props) {
  return Object.freeze({ type: kind, ...props });
}
var ui = surface({
  text(props) {
    if (typeof props === "string") return frozenNode("text", { content: props });
    checkedKeys(props, ["content", "size", "weight", "lineHeight", "color", "mono", "align"], "text");
    return frozenNode("text", props);
  },
  button(props) {
    checkedKeys(props, ["label", "onPress", "variant", "icon", "children"], "button");
    if (typeof props.onPress !== "function") failure("Invalid_request");
    if (typeof props.variant === "string" && !["default", "primary", "outline", "ghost", "destructive"].includes(props.variant))
      failure("Invalid_request");
    return frozenNode("button", props);
  },
  input(props) {
    checkedKeys(props, ["value", "placeholder", "onChange", "onSubmit"], "input");
    if (typeof props.onChange !== "function") failure("Invalid_request");
    return frozenNode("text-input", props);
  },
  checkbox(props) {
    checkedKeys(props, ["checked", "label", "onToggle"], "checkbox");
    if (typeof props.onToggle !== "function") failure("Invalid_request");
    return frozenNode("checkbox", props);
  },
  link(props) {
    checkedKeys(props, ["label", "url"], "link");
    return frozenNode("link", props);
  },
  column(props, children) {
    if (Array.isArray(props)) return frozenNode("column", { children: props });
    checkedKeys(props, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "column");
    return frozenNode("column", { ...props, children: children ?? props.children });
  },
  row(props, children) {
    if (Array.isArray(props)) return frozenNode("row", { children: props });
    checkedKeys(props, ["gap", "padding", "cross", "background", "borderColor", "borderWidth", "cornerRadius", "shadow", "width", "maxWidth", "height", "shrink", "children"], "row");
    return frozenNode("row", { ...props, children: children ?? props.children });
  },
  grid(props, children) {
    if (Array.isArray(props)) return frozenNode("grid", { columns: 1, children: props });
    checkedKeys(props, ["columns", "gap", "padding", "children"], "grid");
    const columns = props.columns;
    if (typeof columns !== "number" && !(columns !== null && typeof columns === "object" && stateRefs.has(columns)))
      failure("Invalid_request");
    return frozenNode("grid", { ...props, children: children ?? props.children });
  },
  /* host-painted vector circle primitive for compact swatches and
     affordances. Geometry is logical pixels before canvas scaling. */
  circle(props) {
    checkedKeys(props, ["diameter", "fill", "stroke", "strokeWidth"], "circle");
    return frozenNode("circle", props);
  },
  /* normalized 0..1 scalar input; callers map it into their own units. */
  slider(props) {
    checkedKeys(props, ["value", "label", "onChange"], "slider");
    if (typeof props.onChange !== "function") failure("Invalid_request");
    return frozenNode("slider", props);
  },
  /* first child is the layout base; later children float over it. Wrap
     floating children in ui.align to choose an edge or corner. */
  overlay(props, children) {
    if (Array.isArray(props)) return frozenNode("overlay", { children: props });
    checkedKeys(props, ["alignment", "children"], "overlay");
    return frozenNode("overlay", { ...props, children: children ?? props.children });
  },
  align(props) {
    checkedKeys(props, ["alignment", "child"], "align");
    return frozenNode("align", props);
  },
  /* pointer-enter/leave wrapper for hover-reveal chrome. The callback
     receives {hovered:boolean}; opacity is ordinary reactive tree data. */
  hoverable(props) {
    checkedKeys(props, ["child", "opacity", "onHover"], "hoverable");
    if (typeof props.onHover !== "function") failure("Invalid_request");
    return frozenNode("hoverable", props);
  },
  scroll(child, orientation) {
    if (orientation !== void 0 && orientation !== "vertical" && orientation !== "horizontal") failure("Invalid_request");
    return frozenNode("scroll", orientation === void 0 ? { child } : { child, orientation });
  },
  divider() {
    return frozenNode("divider", {});
  },
  spacer(size) {
    return frozenNode("spacer", size === void 0 ? {} : { size });
  },
  progress(value) {
    return frozenNode("progress", { value });
  },
  /* drawing surface for positioned declarative content and typed connector
     paths. Children come from ui.positioned/ui.path so paths cannot escape
     the canvas coordinate space. */
  canvas(props, children) {
    if (Array.isArray(props)) return frozenNode("canvas", { children: props });
    checkedKeys(props, ["children", "background", "offsetX", "offsetY", "scale", "panEnabled", "onPointer", "onWheel", "onViewport", "onMeasure"], "canvas");
    if (props.onViewport !== void 0 && typeof props.onViewport !== "function" || props.onPointer !== void 0 && typeof props.onPointer !== "function" || props.onWheel !== void 0 && typeof props.onWheel !== "function" || props.onMeasure !== void 0 && typeof props.onMeasure !== "function" || props.panEnabled !== void 0 && typeof props.panEnabled !== "boolean")
      failure("Invalid_request");
    return frozenNode("canvas", {
      ...props,
      children: children ?? props.children
    });
  },
  positioned(props) {
    checkedKeys(props, ["key", "x", "y", "measure", "child"], "positioned");
    if (props.measure !== void 0 && typeof props.measure !== "boolean")
      failure("Invalid_request");
    return Object.freeze({ type: "node", ...props });
  },
  path(props) {
    checkedKeys(
      props,
      ["key", "x", "y", "commands", "stroke", "strokeWidth"],
      "path"
    );
    return Object.freeze({ type: "path", ...props });
  },
  /* raster/vector image. url is http(s), or asset:<path> for a file in
     the open graph's asset store (for example asset:photo.png). Dimension
     props are logical pixels before canvas scaling; min/max constraints
     mirror CSS image sizing while preserving the host's aspect handling. */
  image(props) {
    checkedKeys(props, ["url", "alt", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"], "image");
    return frozenNode("image", props);
  },
  /* host-typeset KaTeX math. display=true uses displayMode; the host
     owns platform rendering and may fall back to source text. */
  math(props) {
    checkedKeys(props, ["tex", "display", "color", "fontSize"], "math");
    return frozenNode("math", props);
  },
  /* Inline rich-text flow: mixed emphasis, internal/external links and
     inline images wrap as one paragraph-like flow. This is generic content
     vocabulary, unlike adjacent text/link nodes which are discrete blocks. */
  richText(props) {
    if (Array.isArray(props)) return frozenNode("rich-text", { runs: props });
    checkedKeys(props, ["runs"], "rich-text");
    return frozenNode("rich-text", props);
  },
  /* Generic drag vocabulary. dropTarget only registers geometry/identity;
     dragSource owns pointer capture and emits lifecycle edges carrying the
     source key, pointer coordinates, and the innermost target identity.
     Plugins compose these primitives for kanban reorder, palettes, resize
     handles, or any other drag interaction — the host has no domain model. */
  dropTarget(props) {
    checkedKeys(props, ["key", "group", "child"], "drop-target");
    return frozenNode("drop-target", props);
  },
  dragSource(props) {
    checkedKeys(
      props,
      ["key", "group", "activationDelayMs", "activationTolerancePx", "child", "onDragStart", "onDragOver", "onDrop", "onDragCancel"],
      "drag-source"
    );
    for (const callback of [props.onDragStart, props.onDragOver, props.onDrop, props.onDragCancel]) {
      if (callback !== void 0 && typeof callback !== "function") failure("Invalid_request");
    }
    return frozenNode("drag-source", props);
  },
  /* host-rendered outliner block embed: the host renders and edits the
     block with the sidebar machinery — plugins never reimplement block
     rendering */
  block(props) {
    checkedKeys(props, ["uuid", "editable"], "block");
    return frozenNode("block", props);
  }
});
function registerChromeContribution(kind, descriptor, handler) {
  if (!activating) return Promise.reject(new PluginError("Unsupported"));
  if (typeof handler !== "function") failure("Invalid_request");
  const copy = data(descriptor);
  if (!copy || typeof copy.key !== "string" || typeof copy.label !== "string" || !copy.key.length || !copy.label.length || copy.key.length > 64 || copy.label.length > 128 || !/^[a-zA-Z0-9_.-]+$/.test(copy.key))
    failure("Invalid_request");
  if (kind === "shortcut" && typeof copy.binding !== "string")
    failure("Invalid_request");
  const wire = {
    kind,
    key: copy.key,
    label: copy.label
  };
  if (typeof copy.icon === "string") wire.icon = copy.icon;
  if (typeof copy.text === "string" && copy.text.length > 0 && copy.text.length <= 8)
    wire.text = copy.text;
  if (copy.flip === true) wire.flip = true;
  if (typeof copy.binding === "string") wire.binding = copy.binding;
  return call(
    (host) => host.registerChrome(
      data(wire),
      (current, event) => withHost(current, async () => {
        await handler(event);
        return [];
      })
    )
  );
}
function navigationTarget(target) {
  const copy = data(target);
  if (!copy || typeof copy !== "object" || Array.isArray(copy))
    failure("Invalid_request");
  const kind = copy.kind;
  const keys = Object.keys(copy);
  if (kind === "page") {
    const title = copy.title;
    const uuid = copy.uuid;
    if (typeof title === "string" && title.length > 0 && keys.length === 2)
      return { kind, title };
    if (typeof uuid === "string" && keys.length === 2) return { kind, uuid };
    failure("Invalid_request");
  }
  if (kind === "block") {
    const uuid = copy.uuid;
    if (typeof uuid === "string" && keys.length === 2) return { kind, uuid };
    failure("Invalid_request");
  }
  if (kind === "journal") {
    const date = copy.date;
    if (typeof date === "string" && keys.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(date))
      return { kind, date };
    failure("Invalid_request");
  }
  failure("Invalid_request");
}
var eventHandlers = {
  settings: [],
  theme: [],
  graph: [],
  key: [],
  network: [],
  "link-hover": [],
  "macro-render": []
};
var eventSubscribed = {
  settings: false,
  theme: false,
  graph: false,
  key: false,
  network: false,
  "link-hover": false,
  "macro-render": false
};
function onHostEvent(kind, handler) {
  if (typeof handler !== "function") failure("Invalid_request");
  eventHandlers[kind].push(handler);
  if (eventSubscribed[kind]) return Promise.resolve();
  return call(
    (host) => host.subscribeEvent(
      kind,
      (current, args) => withHost(current, async () => {
        const payload = data(args);
        for (const fn of eventHandlers[kind]) await fn(payload);
        return [];
      })
    )
  ).then(() => {
    eventSubscribed[kind] = true;
  });
}
var networkMethods = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"];
var forbiddenNetworkHeaders = /* @__PURE__ */ new Set([
  "host",
  "content-length",
  "transfer-encoding",
  "connection",
  "proxy-authorization"
]);
function omitUndefinedNetworkOptions(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const copy = Object.create(Object.getPrototypeOf(value));
  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor) continue;
    if (typeof key === "string" && (key === "method" || key === "headers" || key === "body") && "value" in descriptor && descriptor.value === void 0)
      continue;
    Object.defineProperty(copy, key, descriptor);
  }
  return copy;
}
function networkRequest(value) {
  const copy = data(omitUndefinedNetworkOptions(value));
  if (!copy || typeof copy !== "object" || Array.isArray(copy))
    failure("Invalid_request");
  const input = copy;
  for (const key of Object.keys(input)) {
    if (!["url", "method", "headers", "body"].includes(key))
      failure("Invalid_request");
  }
  const authority = typeof input.url === "string" ? /^https?:\/\/([^/?#]*)/i.exec(input.url)?.[1] : void 0;
  if (typeof input.url !== "string" || authority === void 0 || authority.length === 0 || !/^[A-Za-z0-9._:[\]-]+$/.test(authority))
    failure("Invalid_request");
  if (bytes(input.url) > 2048) failure("Resource_limit");
  const method = input.method === void 0 ? "GET" : String(input.method).toUpperCase();
  if (!networkMethods.includes(method)) failure("Invalid_request");
  const headers = /* @__PURE__ */ Object.create(null);
  if (input.headers !== void 0) {
    if (!input.headers || typeof input.headers !== "object" || Array.isArray(input.headers))
      failure("Invalid_request");
    const entries = Object.entries(input.headers);
    if (entries.length > 32) failure("Resource_limit");
    const seen = /* @__PURE__ */ new Set();
    for (const [name, headerValue] of entries) {
      if (!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(name) || bytes(name) > 64 || typeof headerValue !== "string" || /[\u0000-\u001f\u007f]/.test(headerValue))
        failure("Invalid_request");
      if (bytes(headerValue) > 2048) failure("Resource_limit");
      const lower = name.toLowerCase();
      if (forbiddenNetworkHeaders.has(lower) || seen.has(lower))
        failure("Invalid_request");
      seen.add(lower);
      headers[name] = headerValue;
    }
  }
  if (input.body !== void 0) {
    if (typeof input.body !== "string") failure("Invalid_request");
    if (bytes(input.body) > 24 * 1024) failure("Resource_limit");
  }
  const wire = { url: input.url, method, headers };
  if (typeof input.body === "string") wire.body = input.body;
  return data(wire);
}
function networkResponse(value) {
  const copy = data(value);
  if (!copy || typeof copy !== "object" || Array.isArray(copy))
    failure("Invalid_request");
  const input = copy;
  if (typeof input.status !== "number" || !Number.isInteger(input.status) || !input.headers || typeof input.headers !== "object" || Array.isArray(input.headers) || typeof input.body !== "string")
    failure("Invalid_request");
  return surface({
    status: input.status,
    headers: headerSurface(input.headers),
    body: input.body
  });
}
var networkStreams = /* @__PURE__ */ new Map();
var networkEventsReady = null;
function networkStreamHandlers(value) {
  if (value === void 0) return {};
  if (!value || typeof value !== "object" || Array.isArray(value))
    failure("Invalid_request");
  const input = value;
  const copy = {};
  for (const key of Object.keys(input)) {
    if (!["onResponse", "onChunk", "onDone", "onError"].includes(key))
      failure("Invalid_request");
    const handler = input[key];
    if (typeof handler !== "function") failure("Invalid_request");
    if (key === "onResponse")
      copy.onResponse = handler;
    else if (key === "onChunk")
      copy.onChunk = handler;
    else if (key === "onDone")
      copy.onDone = handler;
    else copy.onError = handler;
  }
  return copy;
}
async function dispatchNetworkStreamEvent(payload) {
  const streamId = payload.streamId;
  if (typeof streamId !== "number" || !Number.isInteger(streamId)) return;
  const handlers = networkStreams.get(streamId);
  if (!handlers) return;
  const type = payload.type;
  if (type === "response" && handlers.onResponse) {
    await handlers.onResponse({
      status: typeof payload.status === "number" ? payload.status : 0,
      headers: headerSurface(
        payload.headers || {}
      )
    });
  } else if (type === "chunk" && handlers.onChunk) {
    await handlers.onChunk(typeof payload.chunk === "string" ? payload.chunk : "");
  } else if (type === "done") {
    networkStreams.delete(streamId);
    if (handlers.onDone) await handlers.onDone({ truncated: payload.truncated === true });
  } else if (type === "error") {
    networkStreams.delete(streamId);
    if (handlers.onError) {
      await handlers.onError({
        error: typeof payload.error === "string" ? payload.error : "network request failed"
      });
    }
  }
}
function ensureNetworkEvents() {
  if (!networkEventsReady) {
    networkEventsReady = onHostEvent(
      "network",
      (payload) => dispatchNetworkStreamEvent(payload)
    );
  }
  return networkEventsReady;
}
async function registerSurfaceWithKind(kind, descriptor, view) {
  if (typeof view !== "function") failure("Invalid_request");
  const copy = data(descriptor);
  const allowedKeys = ["key", "title", "width", "height", "chrome"];
  if (!copy || typeof copy !== "object" || Array.isArray(copy) || Object.keys(copy).some((key2) => !allowedKeys.includes(key2)) || typeof copy.key !== "string" || typeof copy.title !== "string" || !/^[a-zA-Z0-9_.-]+$/.test(copy.key) || !copy.title.length || copy.width !== void 0 && (typeof copy.width !== "number" || copy.width <= 0 || copy.width > 1) || copy.height !== void 0 && (typeof copy.height !== "number" || copy.height <= 0 || copy.height > 1) || copy.chrome !== void 0 && copy.chrome !== "framed" && copy.chrome !== "frameless")
    failure("Invalid_request");
  if (bytes(copy.key) > 64 || bytes(copy.title) > 128)
    failure("Resource_limit");
  const key = copy.key;
  const surface2 = { key, title: copy.title, kind };
  if (typeof copy.width === "number") surface2.width = copy.width;
  if (typeof copy.height === "number") surface2.height = copy.height;
  if (typeof copy.chrome === "string") surface2.chrome = copy.chrome;
  await call((host) => host.registerSurface(surface2));
  panelBindings.set(key, view);
  const pending2 = /* @__PURE__ */ new Map();
  const tree = await serializeUiTree(await view(), 0, [key], pending2);
  await call((host) => host.setUiTree(key, tree));
  commitHandlers(pending2);
}
var logseq = surface({
  ready,
  get baseInfo() {
    if (!info) failure("Invalid_request");
    return info;
  },
  Editor: surface({
    /* Inline macro renderer occurrence input. Payload: slot, name,
       arguments, blockUuid. The plugin responds by pushing a declarative
       tree to the supplied slot key. */
    onMacroRenderer(handler) {
      return onHostEvent("macro-render", handler);
    },
    /* semantic editor decoration: bullet threading visuals are rendered
       by the host outliner; the plugin only supplies configuration.
       Width in px, color any CSS color — both optional, host theme
       defaults apply when omitted. */
    async setBulletThreading(config) {
      if (config === null || typeof config !== "object") failure("Invalid_request");
      const wire = { enabled: config.enabled !== false };
      if (typeof config.width === "number") wire.width = config.width;
      if (typeof config.color === "string") wire.color = config.color;
      await call((host) => host.setBulletThreading(wire));
    },
    insertBatchBlock(value, batch, opts = {}) {
      const target = identity(value), roots = batchBlocks(batch), flags = batchOptions(opts);
      return call((host) => host.insertBatchBlock(target, roots, flags));
    },
    prependBlockInPage(page, text2, opts = {}) {
      const target = identity(page), body = content(text2), values = pageInsertOptions(opts);
      return call(
        (host) => host.insertPageBlock(target, body, "prepend", values)
      );
    },
    appendBlockInPage(page, text2, opts = {}) {
      const target = identity(page), body = content(text2), values = pageInsertOptions(opts);
      return call(
        (host) => host.insertPageBlock(target, body, "append", values)
      );
    },
    patchBlockProperties(value, patch) {
      const target = identity(value), values = propertyValues(patch, true);
      return call((host) => host.patchBlockProperties(target, values)).then(
        () => void 0
      );
    },
    setBlockProperties(value, properties) {
      const target = identity(value), values = propertyValues(properties);
      return call((host) => host.patchBlockProperties(target, values)).then(
        () => void 0
      );
    },
    createBlock(value, text2, opts = {}) {
      const target = identity(value), body = content(text2), copy = data(opts);
      if (!copy || typeof copy !== "object" || Array.isArray(copy))
        failure("Invalid_request");
      const { properties = {}, ...position } = copy;
      const values = propertyValues(properties), flags = insertionOptions(position);
      return call(
        (host) => host.createBlockWithProperties(target, body, flags, values)
      );
    },
    getCurrentPageBlocksTree() {
      return call((host) => host.getCurrentPageBlocksTree());
    },
    getSelectedBlocks() {
      return call((host) => host.getSelectedBlocks());
    },
    getBlockProperty(value, key) {
      const target = identity(value);
      const name = propertyIdent(key);
      return call((host) => host.getBlockProperty(target, name));
    },
    getPageProperties(value) {
      const key = identity(value);
      return call((host) => host.getPageProperties(key));
    },
    getTodayPage() {
      return call((host) => host.getTodayPage());
    },
    getAllPages(...args) {
      if (args.length !== 0) failure("Unsupported");
      return call((host) => host.getAllPages());
    },
    getPageBlocksTree(value) {
      const key = identity(value);
      return call((host) => host.getPageBlocksTree(key));
    },
    getBlockChildren(value) {
      const key = identity(value);
      return call((host) => host.getBlockChildren(key));
    },
    removeBlock(value) {
      const key = identity(value);
      return call((host) => host.removeBlock(key));
    },
    moveBlock(source, target, opts = {}) {
      const from = identity(source), to = identity(target), flags = data(opts);
      if (!flags || typeof flags !== "object" || Array.isArray(flags) || Object.entries(flags).some(
        ([key, value]) => !["before", "children"].includes(key) || typeof value !== "boolean"
      ) || flags.before && flags.children)
        failure("Invalid_request");
      return call((host) => host.moveBlock(from, to, flags));
    },
    createPage(name, properties, opts = {}) {
      const title = content(name), flags = data(opts);
      if (!title.trim()) failure("Invalid_request");
      if (properties !== void 0) {
        const values = data(properties);
        if (!values || typeof values !== "object" || Array.isArray(values))
          failure("Invalid_request");
        if (Object.keys(values).length) failure("Unsupported");
      }
      if (!flags || typeof flags !== "object" || Array.isArray(flags))
        failure("Invalid_request");
      for (const [key, value] of Object.entries(flags)) {
        if (key === "customUUID") {
          if (typeof value !== "string") failure("Invalid_request");
          insertionOptions({ customUUID: value });
        } else if (key === "redirect") {
          if (value !== false) failure("Unsupported");
        } else if (["journal", "class", "schema"].includes(key))
          failure("Unsupported");
        else failure("Invalid_request");
      }
      return call((host) => host.createPage(title, flags));
    },
    renamePage(value, name) {
      const key = identity(value), title = content(name);
      if (!title.trim()) failure("Invalid_request");
      return call((host) => host.renamePage(key, title));
    },
    deletePage(value) {
      const key = identity(value);
      return call((host) => host.deletePage(key));
    },
    getPreviousSiblingBlock(value) {
      const key = identity(value);
      return call((host) => host.getSiblingBlock("previous", key));
    },
    getNextSiblingBlock(value) {
      const key = identity(value);
      return call((host) => host.getSiblingBlock("next", key));
    },
    async checkEditing() {
      return (await call((host) => host.getEditingState()))?.blockUuid ?? false;
    },
    async getEditingBlockContent() {
      return (await call((host) => host.getEditingState()))?.text ?? null;
    },
    getCurrentBlock: () => call((host) => host.getCurrentBlock()),
    getCurrentPage: () => call((host) => host.getCurrentPage()),
    getBlock(value, opts) {
      const children = options(opts);
      const key = identity(value);
      return call(
        (host) => children ? host.getBlockTree(key) : host.getBlock(key)
      );
    },
    getPage(value, opts) {
      if (options(opts)) failure("Unsupported");
      const key = identity(value);
      return call((host) => host.getPage(key));
    },
    getBlockProperties(value) {
      const key = identity(value);
      return call((host) => host.getBlockProperties(key));
    },
    insertBlock(value, text2, opts) {
      const key = identity(value), body = content(text2), flags = insertionOptions(opts);
      return call((host) => host.insertBlock(key, body, flags));
    },
    updateBlock(value, text2, opts = {}) {
      const key = identity(value), body = content(text2);
      const copy = data(opts);
      if (!copy || typeof copy !== "object" || Array.isArray(copy))
        failure("Invalid_request");
      for (const name of Object.keys(copy)) {
        if (name === "schema") failure("Unsupported");
        if (name !== "properties") failure("Invalid_request");
      }
      const patch = "properties" in copy ? copy.properties : {};
      if (!patch || typeof patch !== "object" || Array.isArray(patch))
        failure("Invalid_request");
      if (Object.keys(patch).length > 32) failure("Resource_limit");
      for (const [name, value2] of Object.entries(patch)) {
        propertyKey(name);
        if (value2 !== null && !["string", "number", "boolean"].includes(typeof value2))
          failure("Unsupported");
      }
      return call(
        (host) => host.updateBlock(
          key,
          body,
          patch
        )
      );
    },
    upsertBlockProperty(value, key, property, opts) {
      const target = identity(value), name = propertyKey(key), copy = data(property);
      if (copy === null) failure("Invalid_request");
      if (typeof copy !== "string" && typeof copy !== "number" && typeof copy !== "boolean")
        failure("Unsupported");
      emptyOptions(opts, ["reset", "entityId"], true);
      return call((host) => host.upsertBlockProperty(target, name, copy));
    },
    removeBlockProperty(value, key) {
      const target = identity(value), name = propertyKey(key);
      return call((host) => host.removeBlockProperty(target, name));
    },
    getPageLinkedReferences(value) {
      const key = identity(value);
      return call((host) => host.getPageLinkedReferences(key));
    },
    /* Activation-time block context-menu contribution. The host supplies
       the menu item label; invocation receives the context block UUID. */
    registerBlockContextMenuItem(descriptor, handler) {
      return registerChromeContribution("block-context-menu", descriptor, handler);
    }
  }),
  DB: surface({
    q: datascriptQuery,
    datascriptQuery,
    querySimple
  }),
  state,
  ui,
  useSettingsSchema(entries) {
    if (!activating) return Promise.reject(new PluginError("Unsupported"));
    if (!Array.isArray(entries) || entries.length > 64) failure("Invalid_request");
    const schema = entries.map((entry) => {
      const copy = data(entry);
      if (!copy || typeof copy !== "object" || Array.isArray(copy) || typeof copy.key !== "string" || !/^[a-zA-Z0-9_.-]+$/.test(copy.key) || !["boolean", "number", "string", "enum"].includes(String(copy.type)))
        failure("Invalid_request");
      if (copy.type === "enum" && !Array.isArray(copy.choices))
        failure("Invalid_request");
      return copy;
    });
    return call((host) => host.useSettingsSchema(schema));
  },
  Settings: surface({
    async all() {
      const value = await call((host) => host.getSettings());
      if (!value || typeof value !== "object" || Array.isArray(value))
        failure("Invalid_request");
      return value;
    },
    async get(key) {
      const value = await call((host) => host.getSettings());
      if (!value || typeof value !== "object" || Array.isArray(value))
        failure("Invalid_request");
      const all = value;
      return Object.prototype.hasOwnProperty.call(all, key) ? all[key] : null;
    },
    set(key, value) {
      if (typeof key !== "string" || !/^[a-zA-Z0-9_.-]+$/.test(key))
        failure("Invalid_request");
      const copy = data(value);
      if (typeof copy !== "boolean" && typeof copy !== "number" && typeof copy !== "string")
        failure("Unsupported");
      return call((host) => host.updateSetting(key, copy));
    }
  }),
  Network: surface({
    /* Host-mediated non-streaming fetch. The request is performed inside the
       current invocation and is therefore intentionally short-timeout and
       small-response; use fetchStream for LLM-length or incremental output. */
    async fetch(request) {
      const wire = networkRequest(request);
      return networkResponse(await call((host) => host.networkFetch(wire)));
    },
    /* Start a host-owned streaming request. The returned promise resolves
       when the host accepts and registers the stream, not when the response
       finishes. Response/chunk/done/error notifications arrive as later
       network event invocations after the initiating invocation retires. */
    async fetchStream(request, handlers = {}) {
      const wire = networkRequest(request);
      const callbacks = networkStreamHandlers(handlers);
      await ensureNetworkEvents();
      const reply = data(await call((host) => host.networkFetchStream(wire)));
      if (!reply || typeof reply !== "object" || Array.isArray(reply) || typeof reply.streamId !== "number" || !Number.isInteger(
        reply.streamId
      ))
        failure("Invalid_request");
      const streamId = reply.streamId;
      networkStreams.set(streamId, callbacks);
      return surface({
        streamId,
        async cancel() {
          networkStreams.delete(streamId);
          await call((host) => host.networkCancelStream(streamId));
        }
      });
    }
  }),
  UI: surface({
    /* Write plain text to the host clipboard. The host owns clipboard
       permission/policy; the plugin only supplies text. */
    async writeClipboardText(text2) {
      if (typeof text2 !== "string") failure("Invalid_request");
      await call((host) => host.writeClipboardText(text2));
    },
    /* Show a host notification and resolve with its notification key.
       Severity is closed host vocabulary rather than arbitrary styling. */
    async showMsg(message, status, _opts) {
      const severity = status === void 0 ? "success" : status;
      if (typeof message !== "string" || !["success", "warning", "error"].includes(severity))
        failure("Invalid_request");
      const value = await call((host) => host.showToast(message, severity));
      const copy = data(value);
      return typeof copy.key === "string" ? copy.key : "";
    },
    registerPanel(descriptor) {
      if (!activating) return Promise.reject(new PluginError("Unsupported"));
      const copy = data(descriptor);
      if (!copy || typeof copy !== "object" || Array.isArray(copy) || Object.keys(copy).length !== 2 || typeof copy.key !== "string" || typeof copy.title !== "string" || !/^[a-zA-Z0-9_.-]+$/.test(copy.key) || !copy.title.length)
        failure("Invalid_request");
      if (bytes(copy.key) > 64 || bytes(copy.title) > 128)
        failure("Resource_limit");
      const surface2 = { key: copy.key, title: copy.title };
      return call((host) => host.registerSurface(surface2));
    },
    async setTree(key, tree) {
      const surface2 = surfaceKey(key);
      const pending2 = /* @__PURE__ */ new Map();
      const serialized = await serializeUiTree(tree, 0, [surface2], pending2);
      await call((host) => host.setUiTree(surface2, serialized));
      commitHandlers(pending2);
    },
    async panel(descriptor, view) {
      return registerSurfaceWithKind("panel", descriptor, view);
    },
    /* a popup surface floats anchored below the toolbar instead of
       living in the sidebar — visibility toggles when any toolbar item
       of the owning plugin is pressed, mirroring the original
       journals-calendar interaction */
    async popup(descriptor, view) {
      return registerSurfaceWithKind("popup", descriptor, view);
    },
    /* plugin-controlled popup visibility: close after selection, open
       from a command, etc. Toolbar toggling stays host-driven. */
    async setPopupVisible(key, visible) {
      if (typeof key !== "string" || typeof visible !== "boolean") failure("Invalid_request");
      await call((host) => host.setSurfaceVisible(key, visible));
    },
    /* Anchor a popup surface to a viewport rect. Passing null clears the
       explicit anchor and restores the surface's normal toolbar/cover
       placement. The rect is input geometry, not a layout channel. */
    async setPopupAnchor(key, anchor) {
      if (typeof key !== "string") failure("Invalid_request");
      if (anchor !== null) {
        if (!anchor || typeof anchor !== "object" || Array.isArray(anchor)) failure("Invalid_request");
        for (const field of ["x", "y", "width", "height"]) {
          if (typeof anchor[field] !== "number" || !Number.isFinite(anchor[field])) failure("Invalid_request");
        }
        if (anchor.width < 0 || anchor.height < 0) failure("Invalid_request");
      }
      await call((host) => host.setSurfaceAnchor(key, anchor));
    },
    /* Ask the host to rasterize the live canvas inside one of this
       plugin's declarative surfaces and offer the PNG through the host's
       normal save-file flow. The plugin supplies only a display filename;
       pixels and destination selection stay host-owned. */
    async exportSurfacePng(key, filename) {
      const surface2 = surfaceKey(key);
      if (typeof filename !== "string" || filename.length === 0 || filename.length > 120 || filename.indexOf("/") !== -1 || filename.indexOf("\\") !== -1)
        failure("Invalid_request");
      await call((host) => host.exportSurfacePng(surface2, filename));
    },
    /* Vector-export the same canvas viewport. The request resolves once
       the host accepts it; rasterization/serialization and the save dialog
       are host-side asynchronous work outside the invocation budget. */
    async exportSurfaceSvg(key, filename) {
      const surface2 = surfaceKey(key);
      if (typeof filename !== "string" || filename.length === 0 || filename.length > 120 || filename.indexOf("/") !== -1 || filename.indexOf("\\") !== -1)
        failure("Invalid_request");
      await call((host) => host.exportSurfaceSvg(surface2, filename));
    },
    /* Popup keyboard input. The host delivers keydown while this plugin's
       popup surface is open and suppresses host shortcuts for that stroke.
       Delivery is asynchronous through the QuickJS event bridge, so Escape
       also performs its host default (popup dismissal) in v1. */
    onKey(handler) {
      return onHostEvent("key", handler);
    }
  }),
  App: surface({
    navigate(target) {
      return call((host) => host.navigate(navigationTarget(target)));
    },
    openInSidebar(target) {
      return call((host) => host.openInSidebar(navigationTarget(target)));
    },
    /* Browser-style navigation history. These are the portable equivalent
       of Logseq's go/backward and go/forward command invocations. */
    navigateBack() {
      return call((host) => host.navigateBack());
    },
    navigateForward() {
      return call((host) => host.navigateForward());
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
    registerToolbarItem(descriptor, handler) {
      return registerChromeContribution("toolbar", descriptor, handler);
    },
    registerShortcut(descriptor, handler) {
      return registerChromeContribution("shortcut", descriptor, handler);
    },
    /* Register a command-palette entry. Palette invocation uses the same
       activation-time callback lifecycle as toolbar and shortcut chrome;
       host-reserved keybindings are a separate shortcut contribution. */
    registerCommandPalette(descriptor, handler) {
      return registerChromeContribution("command-palette", descriptor, handler);
    },
    /* Change notifications: the callback fires when the plugin's own
       settings are written, when the effective theme mode flips, or
       (rate-limited) when graph data changes. The payload is advisory;
       plugins re-read state rather than diffing it. */
    onSettingsChanged(handler) {
      return onHostEvent("settings", handler);
    },
    onThemeModeChanged(handler) {
      return onHostEvent("theme", handler);
    },
    onGraphChanged(handler) {
      return onHostEvent("graph", handler);
    },
    /* Debounced external-link hover input. Payload: phase, url, text,
       and viewport rect. Host timing is part of the input primitive. */
    onLinkHover(handler) {
      return onHostEvent("link-hover", handler);
    },
    /* Host projection: graph identity and user preferences the host
       chooses to expose. `preferences.themeMode` is 'light' or 'dark'
       when the host exposes app-theme state; use onThemeModeChanged to
       follow subsequent switches. Shape is host-owned; unknown or
       missing keys must be tolerated by plugins. */
    async getHostInfo() {
      const value = data(await call((host) => host.getHostInfo()));
      if (!value || typeof value !== "object" || Array.isArray(value))
        failure("Invalid_request");
      return value;
    }
  }),
  Commands: surface({
    registerEditorCommand(descriptor, handler) {
      if (!activating) return Promise.reject(new PluginError("Unsupported"));
      if (typeof handler !== "function") failure("Invalid_request");
      const copy = data(descriptor);
      if (!copy || typeof copy !== "object" || Array.isArray(copy) || Object.keys(copy).length !== 2 || typeof copy.key !== "string" || typeof copy.label !== "string" || !/^[a-zA-Z0-9_.-]+$/.test(copy.key) || !copy.label.length || Array.from(copy.label).some((char) => {
        const code = char.codePointAt(0);
        return code < 32 || code >= 127 && code <= 159;
      }))
        failure("Invalid_request");
      if (bytes(copy.key) > 64 || bytes(copy.label) > 128)
        failure("Resource_limit");
      const command = { key: copy.key, label: copy.label };
      return call(
        (host) => host.registerEditorCommand(
          command,
          (current) => withHost(current, async () => {
            const result = await handler();
            data(result);
            return result;
          })
        )
      );
    }
  })
});
Object.defineProperty(globalThis, "logseq", { value: logseq });
Object.defineProperty(globalThis, "console", {
  value: surface({
    log: (...values) => diagnostic("info", values),
    info: (...values) => diagnostic("info", values),
    warn: (...values) => diagnostic("warn", values),
    error: (...values) => diagnostic("error", values),
    debug: (...values) => diagnostic("debug", values)
  })
});
async function drainHostContinuations() {
  for (; ; ) {
    while (pending.size) await Promise.allSettled([...pending]);
    let reopened = false;
    for (let turn = 0; turn < 8; turn++) {
      await Promise.resolve();
      if (pending.size) {
        reopened = true;
        break;
      }
    }
    if (!reopened) return;
  }
}
async function withHost(host, action) {
  if (activeHost) failure("Invalid_request");
  activeHost = host;
  try {
    const result = await action();
    await drainHostContinuations();
    return result;
  } finally {
    try {
      while (diagnostics.length) {
        const entry = diagnostics.shift();
        await call((current) => current.log(entry.level, entry.text));
      }
      diagnosticBytes = 0;
    } finally {
      activeHost = null;
    }
  }
}
async function activate(host) {
  if (activating) failure("Invalid_request");
  if (initialized) return [];
  activating = true;
  try {
    return await withHost(host, async () => {
      info = pluginInfo(await call((current) => current.getPluginInfo()));
      initialized = true;
      const initializers = [];
      for (const registration of registrations.splice(0)) {
        initializers.push(
          Promise.resolve().then(() => {
            const completion = registration.callback?.(info);
            registration.resolve();
            return completion;
          }).then(
            () => registration.resolve(),
            (error) => {
              registration.reject(error);
              throw error;
            }
          )
        );
      }
      await Promise.all(initializers);
      await drainHostContinuations();
      return [];
    });
  } catch (error) {
    for (const registration of registrations.splice(0))
      registration.reject(error);
    throw error;
  } finally {
    activating = false;
  }
}

// src/host.ts
var EMPTY_BOARD_TEXT = "Enter some parameters, data or access the README for more instructions.";
function optionalFunction(object, name) {
  try {
    const value = object[name];
    return typeof value === "function" ? value.bind(object) : void 0;
  } catch {
    return void 0;
  }
}
async function querySimple2(text2, sourceBlockUuid) {
  const method = optionalFunction(logseq.DB, "querySimple");
  if (!method) return null;
  try {
    const result = await method({ text: text2, sourceBlockUuid });
    return Array.isArray(result) ? result : null;
  } catch (error) {
    console.warn("kanban simple query failed", error instanceof Error ? error.message : String(error));
    return null;
  }
}
async function readBlock(uuid, includeChildren = false) {
  return includeChildren ? logseq.Editor.getBlock(uuid, { includeChildren: true }) : logseq.Editor.getBlock(uuid);
}
async function registerCopyKanbanContextCommand(handler) {
  const method = optionalFunction(logseq.Editor, "registerBlockContextMenuItem");
  if (!method) return false;
  try {
    await method({ key: "copy-kanban-html", label: "Copy Kanban HTML" }, handler);
    return true;
  } catch (error) {
    console.warn("kanban block context registration failed", error instanceof Error ? error.message : String(error));
    return false;
  }
}
async function writeClipboardText(text2) {
  const uiMethod = optionalFunction(logseq.UI, "writeClipboardText");
  const appMethod = optionalFunction(logseq.App, "writeClipboardText");
  const method = uiMethod ?? appMethod;
  if (!method) return false;
  try {
    await method(text2);
    return true;
  } catch {
    return false;
  }
}
async function notifyCopySuccess() {
  const method = optionalFunction(logseq.UI, "showMsg");
  if (!method) return;
  try {
    await method("Kanban HTML copied to clipboard", "warning");
  } catch {
  }
}
function cardBody(runs) {
  return text(runs.map((run) => run.kind === "image" ? run.alt : run.text).join(""));
}
var STANDARD_LAYOUT = {
  boardPadding: 5,
  columnMargin: 5,
  columnPadding: 15,
  columnRadius: 2,
  columnBackground: "#eeeeee",
  columnHoverLift: 8,
  columnHoverTransitionMs: 100,
  headerPaddingBottom: 10,
  headerWeight: 700,
  cardRadius: 3,
  cardBackground: "#ffffff",
  cardPadding: 10,
  cardGap: 7
};
var DND_LAYOUT = {
  boardGap: 8,
  columnWidth: 250,
  columnPadding: 10,
  columnRadius: 3,
  columnBackground: "#ebecf0",
  titleSize: 14,
  titleWeight: 600,
  titleColor: "#172b4d",
  titlePaddingX: 8,
  titlePaddingY: 10,
  contentPaddingX: 4,
  contentPaddingBottom: 8,
  cardRadius: 3,
  cardBackground: "#ffffff",
  cardHoverBackground: "#f4f5f7",
  cardMarginBottom: 8,
  cardPaddingX: 8,
  cardPaddingY: 6,
  cardTextSize: 14,
  cardTextColor: "#172b4d",
  overlayOpacity: 0.9,
  overlayRotationDegrees: 2,
  activationDelayMs: 100,
  activationTolerancePx: 5
};
function text(value, style = {}) {
  return logseq.ui.text({ content: value, ...style });
}
function standardCard(model, card) {
  return logseq.ui.column(
    {
      padding: STANDARD_LAYOUT.cardPadding,
      width: model.cardWidth,
      shrink: 0,
      background: STANDARD_LAYOUT.cardBackground,
      cornerRadius: STANDARD_LAYOUT.cardRadius,
      shadow: true
    },
    [cardBody(card.runs)]
  );
}
function standardColumn(model, column) {
  const cards = column.cards.map((card) => standardCard(model, card));
  return logseq.ui.column(
    {
      gap: 0,
      padding: STANDARD_LAYOUT.columnPadding,
      width: model.cardWidth + 2 * STANDARD_LAYOUT.columnPadding,
      shrink: 0,
      background: STANDARD_LAYOUT.columnBackground,
      cornerRadius: STANDARD_LAYOUT.columnRadius
    },
    [
      text(column.title, { weight: STANDARD_LAYOUT.headerWeight }),
      logseq.ui.spacer(STANDARD_LAYOUT.headerPaddingBottom),
      logseq.ui.column({ gap: STANDARD_LAYOUT.cardGap, padding: 0 }, cards)
    ]
  );
}
function standardBoardNode(model, onRefresh) {
  const children = [];
  if (model.showRefresh) {
    children.push(
      logseq.ui.button({
        label: "Re-render Query Data",
        variant: "outline",
        onPress: onRefresh
      })
    );
  }
  if (model.columns.length === 0) {
    children.push(text(EMPTY_BOARD_TEXT, { color: "#666666" }));
  } else {
    children.push(
      logseq.ui.scroll(
        logseq.ui.row(
          {
            gap: STANDARD_LAYOUT.columnMargin,
            padding: 0,
            shrink: 0,
            cross: "start"
          },
          model.columns.map((column) => standardColumn(model, column))
        ),
        "horizontal"
      )
    );
  }
  return logseq.ui.column(
    {
      gap: 4,
      padding: STANDARD_LAYOUT.boardPadding,
      ...model.boardMaxWidth === void 0 ? {} : { maxWidth: model.boardMaxWidth }
    },
    children
  );
}
function dragIdentity(columnUuid, cardUuid) {
  return {
    key: cardUuid ? `card:${cardUuid}` : `column:${columnUuid}`,
    columnUuid,
    ...cardUuid ? { cardUuid } : {}
  };
}
function parseDragIdentity(key) {
  if (key.startsWith("card:")) return { kind: "card", uuid: key.slice(5) };
  if (key.startsWith("column:")) return { kind: "column", uuid: key.slice(7) };
  return void 0;
}
function dndCard(model, column, card, state2, handlers) {
  const identity2 = dragIdentity(column.uuid, card.uuid);
  const active = state2.activeCardUuid === card.uuid;
  const body = logseq.ui.column(
    {
      padding: DND_LAYOUT.cardPaddingY,
      width: DND_LAYOUT.columnWidth - 2 * DND_LAYOUT.contentPaddingX,
      background: active ? DND_LAYOUT.cardHoverBackground : DND_LAYOUT.cardBackground,
      cornerRadius: DND_LAYOUT.cardRadius,
      shadow: true
    },
    [cardBody(card.runs)]
  );
  return logseq.ui.dropTarget({
    key: identity2.key,
    group: model.occurrenceId,
    child: logseq.ui.dragSource({
      key: identity2.key,
      group: model.occurrenceId,
      activationDelayMs: DND_LAYOUT.activationDelayMs,
      activationTolerancePx: DND_LAYOUT.activationTolerancePx,
      child: body,
      onDragStart: handlers.onDragStart,
      onDragOver: handlers.onDragOver,
      onDrop: handlers.onDrop,
      onDragCancel: handlers.onDragCancel
    })
  });
}
function dndColumn(model, column, state2, handlers) {
  const cards = [];
  const target = state2.dropTarget?.columnUuid === column.uuid ? state2.dropTarget : void 0;
  const placeholder = () => logseq.ui.column(
    {
      height: 6,
      width: DND_LAYOUT.columnWidth - 2 * DND_LAYOUT.contentPaddingX,
      shrink: 0,
      background: "#579dff",
      cornerRadius: 3
    },
    []
  );
  if (target?.placement === "first") cards.push(placeholder());
  for (const card of column.cards) {
    if (target?.anchorUuid === card.uuid && target.placement === "before") cards.push(placeholder());
    cards.push(dndCard(model, column, card, state2, handlers));
    if (target?.anchorUuid === card.uuid && target.placement === "after") cards.push(placeholder());
  }
  if (cards.length === 0) cards.push(logseq.ui.spacer(24));
  const identity2 = dragIdentity(column.uuid);
  return logseq.ui.dropTarget({
    key: identity2.key,
    group: model.occurrenceId,
    child: logseq.ui.column(
      {
        gap: 0,
        padding: DND_LAYOUT.columnPadding,
        width: DND_LAYOUT.columnWidth + 2 * DND_LAYOUT.columnPadding,
        shrink: 0,
        background: DND_LAYOUT.columnBackground,
        cornerRadius: DND_LAYOUT.columnRadius
      },
      [
        text(column.title, {
          size: DND_LAYOUT.titleSize,
          weight: DND_LAYOUT.titleWeight,
          color: DND_LAYOUT.titleColor
        }),
        logseq.ui.spacer(DND_LAYOUT.titlePaddingY),
        logseq.ui.column({ gap: DND_LAYOUT.cardMarginBottom, padding: 0 }, cards),
        logseq.ui.spacer(DND_LAYOUT.contentPaddingBottom)
      ]
    )
  });
}
function dndBoardNode(model, state2, handlers) {
  return logseq.ui.scroll(
    logseq.ui.row(
      { gap: DND_LAYOUT.boardGap, padding: 0, cross: "start", shrink: 0 },
      model.columns.map((column) => dndColumn(model, column, state2, handlers))
    ),
    "horizontal"
  );
}

// src/content.ts
var MARKERS = [
  "NOW",
  "LATER",
  "DOING",
  "DONE",
  "CANCELLED",
  "CANCELED",
  "IN-PROGRESS",
  "TODO",
  "WAITING",
  "WAIT"
];
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function removeMarkers(text2) {
  let result = text2;
  for (const marker of MARKERS) {
    const rx = new RegExp(`(^|[^\\p{L}\\p{N}_])${escapeRegExp(marker)}(?=$|[^\\p{L}\\p{N}_])`, "u");
    result = result.replace(rx, "$1");
  }
  return result;
}
function stripTaskMetadata(content2) {
  let text2 = removeMarkers(content2);
  const logbook = text2.indexOf(":LOGBOOK:");
  if (logbook >= 0) text2 = text2.substring(0, logbook);
  if (text2.includes("SCHEDULED:") || text2.includes("DEADLINE:")) {
    text2 = text2.replace(/(SCHEDULED|DEADLINE): <\d{4}-\d{2}-\d{2} [A-Za-z]{3} \d{2}:\d{2}>/g, "");
  }
  return text2;
}
var UUID_RE = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
function collect(output, text2, regex, kind, priority, adjust) {
  regex.lastIndex = 0;
  for (let match = regex.exec(text2); match; match = regex.exec(text2)) {
    if (match[0].length === 0) {
      regex.lastIndex += 1;
      continue;
    }
    const range = adjust?.(match) ?? { start: match.index, end: match.index + match[0].length };
    if (!range || range.end <= range.start) continue;
    output.push({
      start: range.start,
      end: range.end,
      kind,
      priority,
      raw: text2.slice(range.start, range.end),
      groups: match.slice(1)
    });
  }
}
function trimUrl(match) {
  let url = match[0];
  url = url.replace(/[.,;:!?]+$/g, "");
  if (!url) return void 0;
  return { start: match.index, end: match.index + url.length };
}
function tokenize(text2) {
  const candidates = [];
  collect(
    candidates,
    text2,
    /!\[([^\]\n]*)\]\((\.\.\/assets\/[^)\s]+)\)(\{[^}\n]*\})?/g,
    "image",
    0
  );
  collect(candidates, text2, new RegExp(`\\(\\((${UUID_RE})\\)\\)`, "g"), "block-ref", 1);
  collect(candidates, text2, /#(?:\[\[(\w+(?:[ \t]+\w+)*)\]\]|(\w+))/g, "tag", 2);
  collect(candidates, text2, /\[\[([^\]\n]+)\]\]/g, "page", 3);
  collect(candidates, text2, /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/gi, "markdown-link", 4);
  collect(candidates, text2, /https:\/\/[^\s<>"']+/gi, "url", 5, trimUrl);
  collect(candidates, text2, /\*\*([^\n]+?)\*\*/g, "bold", 6);
  collect(
    candidates,
    text2,
    /(^|[^*])\*([^*\n]+?)\*(?!\*)/g,
    "italic",
    7,
    (match) => ({
      start: match.index + (match[1]?.length ?? 0),
      end: match.index + match[0].length
    })
  );
  candidates.sort((a, b) => a.start - b.start || a.priority - b.priority || b.end - a.end);
  const accepted = [];
  let occupiedUntil = -1;
  for (const candidate of candidates) {
    if (candidate.start < occupiedUntil) continue;
    accepted.push(candidate);
    occupiedUntil = candidate.end;
  }
  return accepted;
}
function firstNumericAfter(prefix, text2) {
  if (!text2) return void 0;
  const escaped = escapeRegExp(prefix);
  const match = new RegExp(`${escaped}(.*?)(\\d+)`).exec(text2);
  if (!match) return void 0;
  const value = Number(match[2]);
  return Number.isFinite(value) && value > 0 ? value : void 0;
}
function assetPath(value) {
  if (!value || !value.startsWith("../assets/")) return void 0;
  const filename = value.slice("../assets/".length);
  if (!filename || filename.includes("\\") || filename.split("/").some((part) => part === "..")) return void 0;
  return filename;
}
function plain(text2, bold = false, italic = false) {
  if (!text2) return [];
  const run = { kind: "text", text: text2 };
  if (bold) run.bold = true;
  if (italic) run.italic = true;
  return [run];
}
async function resolveBlockReference(uuid) {
  try {
    const block = await readBlock(uuid);
    if (!block) return null;
    const content2 = String(block.content ?? block.title ?? "");
    const idIndex = content2.indexOf("id:: ");
    return idIndex >= 0 ? content2.substring(0, idIndex) : "";
  } catch {
    return null;
  }
}
async function formatCardContent(content2) {
  if (!content2) return [];
  const stripped = stripTaskMetadata(content2);
  const tokens = tokenize(stripped);
  const referenceTexts = /* @__PURE__ */ new Map();
  const referenceUuids = tokens.filter((token) => token.kind === "block-ref").map((token) => token.groups[0]);
  const pageUuidTokens = tokens.filter((token) => token.kind === "page" && new RegExp(`^${UUID_RE}$`).test(token.groups[0] ?? ""));
  await Promise.all([
    ...[...new Set(referenceUuids)].map(async (uuid) => {
      referenceTexts.set(uuid, await resolveBlockReference(uuid));
    }),
    ...[...new Set(pageUuidTokens.map((token) => token.groups[0]))].map(async (uuid) => {
      try {
        const block = await readBlock(uuid);
        const title = String(block?.title ?? block?.content ?? "");
        referenceTexts.set(`page:${uuid}`, title || null);
      } catch {
        referenceTexts.set(`page:${uuid}`, null);
      }
    })
  ]);
  const runs = [];
  let cursor = 0;
  const pushText = (value) => {
    runs.push(...plain(value));
  };
  for (const token of tokens) {
    pushText(stripped.slice(cursor, token.start));
    cursor = token.end;
    if (token.kind === "bold") {
      runs.push(...plain(token.groups[0] ?? "", true));
    } else if (token.kind === "italic") {
      runs.push(...plain(token.groups[1] ?? "", false, true));
    } else if (token.kind === "page") {
      const rawName = token.groups[0] ?? "";
      const resolved = referenceTexts.get(`page:${rawName}`);
      const name = resolved ?? rawName;
      runs.push({ kind: "link", text: name, target: { kind: "page", name } });
    } else if (token.kind === "tag") {
      const name = token.groups[0] ?? token.groups[1] ?? "";
      const badge = name !== "A" && name !== "B" && name !== "C";
      runs.push({ kind: "link", text: name, target: { kind: "page", name }, badge });
    } else if (token.kind === "markdown-link") {
      const label = token.groups[0] ?? "";
      const url = token.groups[1] ?? "";
      runs.push({ kind: "link", text: label, target: { kind: "external", url } });
    } else if (token.kind === "url") {
      const url = token.raw;
      runs.push({ kind: "link", text: url, target: { kind: "external", url } });
    } else if (token.kind === "image") {
      const filename = assetPath(token.groups[1]);
      if (!filename) {
        pushText(token.raw);
        continue;
      }
      const dimensions = token.groups[2];
      const height = firstNumericAfter(":height", dimensions);
      const width = firstNumericAfter(":width", dimensions);
      const image = {
        kind: "image",
        url: `asset:${filename}`,
        alt: token.groups[0] ?? ""
      };
      if (width !== void 0) image.width = width;
      if (height !== void 0) image.height = height;
      runs.push(image);
    } else if (token.kind === "block-ref") {
      const uuid = token.groups[0] ?? "";
      const text2 = referenceTexts.get(uuid);
      if (text2 === null || text2 === void 0) pushText(token.raw);
      else runs.push({ kind: "link", text: text2, target: { kind: "block", uuid } });
    }
  }
  pushText(stripped.slice(cursor));
  return runs;
}

// src/board.ts
function blockText(block) {
  const record = block;
  return String(record.content ?? record.title ?? record.fullTitle ?? record.originalName ?? "");
}
function isEntity(value) {
  return !!value && typeof value === "object" && !Array.isArray(value) && typeof value.uuid === "string";
}
function childEntities(block) {
  if (!block || !Object.prototype.hasOwnProperty.call(block, "children")) return void 0;
  const children = block.children;
  if (!Array.isArray(children)) return void 0;
  return children.filter(isEntity);
}
function scalar(value) {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = scalar(item);
      if (found) return found;
    }
    return void 0;
  }
  if (value && typeof value === "object") {
    const record = value;
    return scalar(record.ident) ?? scalar(record.name) ?? scalar(record.title) ?? scalar(record.label) ?? scalar(record.value);
  }
  return void 0;
}
var LEGACY_MARKERS = /* @__PURE__ */ new Set(["TODO", "NOW", "WAIT", "DOING", "LATER", "WAITING", "IN-PROGRESS", "CANCELLED", "CANCELED", "DONE"]);
function findNamespaced(record, name) {
  for (const source of [record, record.properties]) {
    if (!source || typeof source !== "object") continue;
    for (const [key, entry] of Object.entries(source)) {
      const lowered = key.toLowerCase();
      if (lowered === name || lowered.endsWith(`/${name}`) || lowered.endsWith(`.${name}`)) return entry;
    }
  }
  return void 0;
}
function effectiveMarker(row) {
  const record = row;
  let value = scalar(record.marker) ?? scalar(record.status) ?? scalar(findNamespaced(record, "status"));
  if (!value) return void 0;
  let text2 = value.trim();
  if (text2.startsWith(":")) text2 = text2.slice(1);
  const slash = Math.max(text2.lastIndexOf("/"), text2.lastIndexOf("."));
  if (slash >= 0 && slash + 1 < text2.length) text2 = text2.slice(slash + 1);
  const normalized = text2.replace(/[\s_]+/g, "-").toUpperCase();
  return LEGACY_MARKERS.has(normalized) ? normalized : text2;
}
function priorityOf(row) {
  const record = row;
  if ("priority" in record) return record.priority;
  return findNamespaced(record, "priority");
}
function numericPriority(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  if (value && typeof value === "object") {
    const record = value;
    if (typeof record.sortKey === "number") return record.sortKey;
    if (typeof record.value === "number") return record.value;
  }
  return NaN;
}
async function cardFrom(content2, uuid, key) {
  return { key, uuid, rawContent: content2, runs: await formatCardContent(content2) };
}
async function createNormalBoard(children) {
  const board = [];
  for (const columnBlock of children) {
    const column = {
      key: columnBlock.uuid,
      uuid: columnBlock.uuid,
      title: blockText(columnBlock),
      cards: []
    };
    const cards = childEntities(columnBlock);
    if (!cards) continue;
    for (let index = 0; index < cards.length; index++) {
      const child = cards[index];
      column.cards.push(await cardFrom(blockText(child), child.uuid, `${column.uuid}:${index}:${child.uuid}`));
    }
    board.push(column);
  }
  return board;
}
var QUERY_RE = /\{\{query (.*?)\}\}/;
function extractSimpleQuery(content2) {
  const match = QUERY_RE.exec(content2);
  return match?.[1];
}
async function createNormalBoardWithQuery(children, sourceBlockUuid) {
  const board = [];
  for (const columnBlock of children) {
    const column = {
      key: columnBlock.uuid,
      uuid: columnBlock.uuid,
      title: blockText(columnBlock),
      cards: []
    };
    const queryBlocks = childEntities(columnBlock);
    if (!queryBlocks) continue;
    for (let queryIndex = 0; queryIndex < queryBlocks.length; queryIndex++) {
      const queryBlock = queryBlocks[queryIndex];
      const query = extractSimpleQuery(blockText(queryBlock));
      if (!query) return board;
      const rows = await querySimple2(query, sourceBlockUuid);
      if (!rows) return board;
      for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
        const row = rows[rowIndex];
        const uuid = String(row.uuid ?? `anonymous-${queryIndex}-${rowIndex}`);
        const content2 = String(row.content ?? row.originalName ?? row.title ?? "");
        column.cards.push(await cardFrom(content2, uuid, `${columnBlock.uuid}:${queryIndex}:${rowIndex}:${uuid}`));
      }
    }
    board.push(column);
  }
  return board;
}
async function createTaskBoard(workflowOne, workflowTwo, children) {
  const board = [
    { key: "kanban-lane-1", uuid: workflowOne, title: workflowOne, cards: [] },
    { key: "kanban-lane-2", uuid: workflowTwo, title: workflowTwo, cards: [] },
    { key: "kanban-lane-done", uuid: "DONE", title: "DONE", cards: [] }
  ];
  for (let index = 0; index < children.length; index++) {
    const child = children[index];
    const marker = effectiveMarker(child);
    const lane = marker === workflowOne ? board[0] : marker === workflowTwo ? board[1] : board[2];
    lane.cards.push(await cardFrom(blockText(child), child.uuid, `${lane.key}:${index}:${child.uuid}`));
  }
  return board;
}
var markerOrder = {
  NOW: 2,
  LATER: 5,
  DOING: 4,
  DONE: 111,
  CANCELLED: 8,
  CANCELED: 9,
  "IN-PROGRESS": 7,
  TODO: 1,
  WAITING: 6,
  WAIT: 3,
  default: 999
};
function sortQueryMarkers(markers) {
  return [...markers].sort((a, b) => {
    const orderA = a !== void 0 ? markerOrder[a] ?? markerOrder.default : markerOrder.default;
    const orderB = b !== void 0 ? markerOrder[b] ?? markerOrder.default : markerOrder.default;
    const difference = orderA - orderB;
    if (difference) return difference;
    return (a > b ? 1 : 0) || (a < b ? -1 : 0);
  });
}
async function createQueryBoard(content2, sourceBlockUuid) {
  const query = extractSimpleQuery(content2);
  if (!query) return [];
  const rows = await querySimple2(query, sourceBlockUuid);
  if (!rows) return [];
  const seen = /* @__PURE__ */ new Set();
  const markers = [];
  for (const row of rows) {
    const marker = effectiveMarker(row);
    if (!seen.has(marker)) {
      seen.add(marker);
      markers.push(marker);
    }
  }
  const sortedMarkers = sortQueryMarkers(markers);
  const lanes = /* @__PURE__ */ new Map();
  for (const marker of sortedMarkers) {
    const title = marker ?? "";
    lanes.set(marker, { key: `query-marker:${title}`, uuid: title, title, cards: [] });
  }
  const sortedRows = rows.map((row, index) => ({ row, index, priority: numericPriority(priorityOf(row)) })).sort((a, b) => {
    const left = a.priority;
    const right = b.priority;
    if (Number.isNaN(left) || Number.isNaN(right)) return 0;
    return left - right;
  });
  for (const { row, index } of sortedRows) {
    const marker = effectiveMarker(row);
    const lane = lanes.get(marker);
    if (!lane) continue;
    const uuid = String(row.uuid ?? `anonymous-${index}`);
    lane.cards.push(await cardFrom(String(row.content ?? row.title ?? row.originalName ?? ""), uuid, `${lane.key}:${index}:${uuid}`));
  }
  return [...lanes.values()];
}
async function createDndBoard(columns) {
  const board = [];
  for (const columnBlock of columns) {
    const column = {
      key: columnBlock.uuid,
      uuid: columnBlock.uuid,
      title: blockText(columnBlock),
      cards: []
    };
    for (const [index, child] of (childEntities(columnBlock) ?? []).entries()) {
      column.cards.push(await cardFrom(blockText(child), child.uuid, `${columnBlock.uuid}:${index}:${child.uuid}`));
    }
    board.push(column);
  }
  return board;
}

// src/html.ts
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function targetHref(run) {
  if (run.target.kind === "external") return run.target.url;
  if (run.target.kind === "block") return `logseq://block/${encodeURIComponent(run.target.uuid)}`;
  return `logseq://page/${encodeURIComponent(run.target.name)}`;
}
function runHtml(run) {
  if (run.kind === "text") {
    let text2 = escapeHtml(run.text);
    if (run.italic) text2 = `<i>${text2}</i>`;
    if (run.bold) text2 = `<b>${text2}</b>`;
    return text2;
  }
  if (run.kind === "image") {
    const dimensions = `${run.height ? ` height="${run.height}"` : ""}${run.width ? ` width="${run.width}"` : ""}`;
    return `<img src="${escapeHtml(run.url)}" alt="${escapeHtml(run.alt)}"${dimensions} />`;
  }
  const label = escapeHtml(run.text);
  const href = escapeHtml(targetHref(run));
  const external = run.target.kind === "external" ? ' class="external-link" target="_blank"' : "";
  const anchor = `<a href="${href}"${run.badge ? ' class="kanban-tag"' : external}>${label}</a>`;
  return run.badge ? `<div>${anchor}</div>` : anchor;
}
function runsHtml(runs) {
  return runs.map(runHtml).join("");
}
var BOARD_CSS = `
.query-btn{color:#000;border:1px solid black;margin-top:2px;margin-bottom:2px;margin-left:10px;padding:1px 10px;border-radius:8px;background-color:#eee}
.kanban-standard-wrapper{color:#000;overflow-x:scroll;white-space:nowrap}
.react-kanban-board{padding:5px;display:flex;flex-direction:row;align-items:flex-start}
.react-kanban-card{border-radius:3px;background-color:#fff;padding:10px;margin-bottom:7px;box-sizing:border-box;white-space:normal}
.react-kanban-card__description{padding-top:0}
.react-kanban-column{padding:15px;border-radius:2px;background-color:#eee;margin:5px;vertical-align:top}
.react-kanban-column:hover{transform:translateY(-8px);transition:all .1s}
.react-kanban-column-header{padding-bottom:10px;font-weight:bold}
.kanban-board{display:flex;gap:8px;overflow-x:auto;align-items:flex-start;overflow-y:auto;height:100%;max-height:100vh}
.kanban-tag{display:inline-block;padding:0 10px;background-color:#4CAF50;color:#FFF;border-radius:4px;font-size:.8rem}
.kanban-tag::before{content:"#";margin-right:2px}
.kanban-board .column{background-color:#ebecf0;border-radius:3px;width:250px;padding:10px;min-width:250px;display:flex;flex-direction:column;max-height:calc(100vh - 48px);overflow-y:auto;box-sizing:content-box}
.kanban-board .column h2{font-size:14px;font-weight:600;padding:10px 8px;margin:0;color:#172b4d}
.kanban-board .column-content{padding:0 4px 8px;flex-grow:1}
.kanban-board .task{background-color:#fff;border-radius:3px;box-shadow:0 1px 0 rgba(9,30,66,.25);cursor:pointer;margin-bottom:8px;padding:6px 8px;font-size:14px;color:#172b4d;word-wrap:break-word}
.kanban-board .task:hover{background-color:#f4f5f7}
.kanban-board .task.dragging{opacity:.9;transform:rotate(2deg);box-shadow:0 5px 10px rgba(9,30,66,.15)}
`;
function standardHtml(model) {
  if (model.columns.length === 0) return `<div class="wrapper">${escapeHtml(EMPTY_BOARD_TEXT)}</div>`;
  const width = model.boardMaxWidth ? ` style="max-width:${model.boardMaxWidth}px"` : "";
  const columns = model.columns.map((column) => {
    const cards = column.cards.map((card) => `<div class="react-kanban-card" data-block-uuid="${escapeHtml(card.uuid)}" style="min-width:${model.cardWidth}px;max-width:${model.cardWidth}px"><div class="react-kanban-card__description">${runsHtml(card.runs)}</div></div>`).join("");
    return `<div class="react-kanban-column" data-column-uuid="${escapeHtml(column.uuid)}"><div class="react-kanban-column-header">${escapeHtml(column.title)}</div><div class="react-kanban-column-body">${cards}</div></div>`;
  }).join("");
  const refresh = model.showRefresh ? '<button class="query-btn" type="button">Re-render Query Data</button>' : "";
  return `<div class="wrapper kanban-standard-wrapper"${width}><div class="react-kanban-board">${columns}</div>${refresh}</div>`;
}
function dndHtml(model) {
  const columns = model.columns.map((column) => {
    const cards = column.cards.map((card) => `<div class="task" data-block-uuid="${escapeHtml(card.uuid)}">${runsHtml(card.runs)}</div>`).join("");
    return `<div class="column" data-column-id="${escapeHtml(column.uuid)}"><h2>${escapeHtml(column.title)}</h2><div class="column-content">${cards}</div></div>`;
  }).join("");
  return `<div class="app"><div class="kanban-board" id="kanbandnd_${escapeHtml(model.sourceBlockUuid)}_${escapeHtml(model.occurrenceId)}">${columns}</div></div>`;
}
function boardHtmlDocument(model) {
  const body = model.mode === "dnd" ? dndHtml(model) : standardHtml(model);
  return `<html><head><meta charset="utf-8" /><style>${BOARD_CSS}</style></head><body>${body}</body></html>`.replace(/\s+/g, " ").trim();
}

// src/params.ts
function checkParams(content2) {
  const rxToCheck = {
    card_w: /card-(.*?)(\d+)/,
    board_w: /board-(.*?)(\d+)/,
    data_type: /(query-tasks|query|tasks)/i
  };
  const styles = {
    card_w: "",
    board_w: "",
    data_type: ""
  };
  for (const key of Object.keys(rxToCheck)) {
    const match = rxToCheck[key].exec(content2);
    if (match && match[2]) styles[key] = match[2];
    else if (match && match[0]) styles[key] = match[0];
    else delete styles[key];
  }
  return styles;
}
function positiveWidth(value) {
  if (!value) return void 0;
  const width = Number(value);
  return Number.isFinite(width) && width > 0 ? width : void 0;
}

// main.ts
var mounts = /* @__PURE__ */ new Map();
function textField(value) {
  return typeof value === "string" ? value : "";
}
function numberField(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : -1;
}
function mountFor(slot, sourceBlockUuid, mode) {
  let mount = mounts.get(slot);
  if (!mount) {
    mount = { slot, sourceBlockUuid, mode, revision: 0 };
    mounts.set(slot, mount);
  } else {
    mount.sourceBlockUuid = sourceBlockUuid;
    mount.mode = mode;
    mount.activeCardUuid = void 0;
    mount.dropTarget = void 0;
  }
  return mount;
}
async function pushTree(mount, tree) {
  try {
    await logseq.UI.setTree(mount.slot, tree);
    mount.lastTree = tree;
  } catch (error) {
    if (error instanceof Error && /stale|invalid|unsupported/i.test(error.message)) mounts.delete(mount.slot);
    throw error;
  }
}
function collectSourceUuids(root) {
  const result = /* @__PURE__ */ new Set();
  const visit = (block) => {
    if (!block || typeof block !== "object") return;
    const record = block;
    if (typeof record.uuid === "string") result.add(record.uuid);
    const children = record.children;
    if (Array.isArray(children)) for (const child of children) visit(child);
  };
  visit(root);
  return result;
}
async function renderStandardMount(slot, sourceBlockUuid) {
  const mount = mountFor(slot, sourceBlockUuid, "standard");
  const pushEmptyBoard = async () => {
    mount.revision += 1;
    const model2 = {
      occurrenceId: slot,
      sourceBlockUuid,
      mode: "data",
      revision: mount.revision,
      columns: [],
      cardWidth: 250,
      showRefresh: false
    };
    mount.lastModel = model2;
    await pushTree(mount, standardBoardNode(model2, async () => {
      await renderStandardMount(slot, sourceBlockUuid);
    }));
  };
  const root = await readBlock(sourceBlockUuid, true);
  if (!root) return;
  mount.sourceUuids = collectSourceUuids(root);
  const rootChildren = childEntities(root);
  if (!rootChildren || rootChildren.length === 0) {
    await pushEmptyBoard();
    return;
  }
  const paramsBlock = rootChildren[0];
  if (!paramsBlock) {
    await pushEmptyBoard();
    return;
  }
  const parameterChildren = childEntities(paramsBlock);
  if (!parameterChildren || parameterChildren.length === 0) {
    await pushEmptyBoard();
    return;
  }
  const params = checkParams(blockText(paramsBlock));
  const dataType = params.data_type ?? "";
  let columns;
  let mode = "data";
  if (dataType === "tasks") {
    mode = "tasks";
    const markers = parameterChildren.map((child) => effectiveMarker(child));
    if (markers.includes("TODO") || markers.includes("DOING")) {
      columns = await createTaskBoard("TODO", "DOING", parameterChildren);
    } else {
      columns = await createTaskBoard("NOW", "LATER", parameterChildren);
    }
  } else if (dataType === "query-tasks") {
    mode = "query-tasks";
    const queryContent = parameterChildren[0] ? blockText(parameterChildren[0]) : "";
    if (!queryContent) return;
    columns = await createQueryBoard(queryContent, sourceBlockUuid);
  } else if (dataType === "query") {
    mode = "query";
    columns = await createNormalBoardWithQuery(parameterChildren, sourceBlockUuid);
  } else {
    columns = await createNormalBoard(parameterChildren);
  }
  mount.revision += 1;
  const boardMaxWidth = positiveWidth(params.board_w);
  const model = {
    occurrenceId: slot,
    sourceBlockUuid,
    mode,
    revision: mount.revision,
    columns,
    cardWidth: positiveWidth(params.card_w) ?? 250,
    ...boardMaxWidth === void 0 ? {} : { boardMaxWidth },
    /* Preserve the visible query affordance, but bind it directly to this
       board. The release registered provideModel only in query-tasks, leaving
       query boards dependent on global state and writing a temporary blank
       block; both quirks are deliberately corrected. */
    showRefresh: mode === "query" && columns.length > 0
  };
  mount.lastModel = model;
  const tree = standardBoardNode(model, async () => {
    await renderStandardMount(slot, sourceBlockUuid);
  });
  await pushTree(mount, tree);
}
async function renderDndMount(slot, sourceBlockUuid) {
  const mount = mountFor(slot, sourceBlockUuid, "dnd");
  const root = await readBlock(sourceBlockUuid, true);
  if (!root) return;
  mount.sourceUuids = collectSourceUuids(root);
  const columnsInput = childEntities(root);
  if (!columnsInput) return;
  const columns = await createDndBoard(columnsInput);
  mount.revision += 1;
  const model = {
    occurrenceId: slot,
    sourceBlockUuid,
    mode: "dnd",
    revision: mount.revision,
    columns,
    cardWidth: 250,
    showRefresh: false
  };
  mount.lastModel = model;
  mount.activeCardUuid = void 0;
  mount.dropTarget = void 0;
  await pushTree(mount, dndTree(mount, model));
}
function findCardLocation(model, cardUuid) {
  for (const column of model.columns) {
    const index = column.cards.findIndex((card) => card.uuid === cardUuid);
    if (index >= 0) return { columnUuid: column.uuid, index };
  }
  return void 0;
}
function dragPayload(args, mount, model) {
  const record = args ?? {};
  const source = parseDragIdentity(textField(record.key));
  const cardUuid = source?.kind === "card" ? source.uuid : "";
  return {
    occurrenceId: textField(record.group),
    cardUuid,
    fromColumnUuid: cardUuid ? findCardLocation(model, cardUuid)?.columnUuid : void 0,
    revision: model.revision
  };
}
function targetPayload(args, mount, model) {
  const base = dragPayload(args, mount, model);
  const record = args ?? {};
  const target = parseDragIdentity(textField(record.targetKey));
  const targetY = numberField(record.targetY);
  const targetHeight = numberField(record.targetHeight);
  if (!target) return { ...base, toColumnUuid: "", placement: "after" };
  if (target.kind === "card") {
    const location = findCardLocation(model, target.uuid);
    if (!location) return { ...base, toColumnUuid: "", placement: "after" };
    const before = targetHeight > 0 && targetY >= 0 && targetY < targetHeight / 2;
    return {
      ...base,
      toColumnUuid: location.columnUuid,
      placement: before ? "before" : "after",
      anchorUuid: target.uuid
    };
  }
  const column = locate(model, target.uuid);
  if (!column) return { ...base, toColumnUuid: "", placement: "after" };
  const cards = column.cards.filter((card) => card.uuid !== base.cardUuid);
  if (cards.length === 0) return { ...base, toColumnUuid: column.uuid, placement: "first" };
  const upperHalf = targetHeight > 0 && targetY >= 0 && targetY < targetHeight / 2;
  if (upperHalf) {
    return { ...base, toColumnUuid: column.uuid, placement: "before", anchorUuid: cards[0].uuid };
  }
  return { ...base, toColumnUuid: column.uuid, placement: "after", anchorUuid: cards[cards.length - 1].uuid };
}
function validDragState(mount, event) {
  const model = mount.lastModel;
  if (!model || model.mode !== "dnd") return void 0;
  if (!event.occurrenceId || event.occurrenceId !== mount.slot) return void 0;
  if (event.revision !== model.revision || event.revision !== mount.revision) return void 0;
  return model;
}
function dndTree(mount, model) {
  return dndBoardNode(
    model,
    { activeCardUuid: mount.activeCardUuid, dropTarget: mount.dropTarget },
    {
      onDragStart: async (args) => {
        const event = dragPayload(args, mount, model);
        if (!validDragState(mount, event)) return;
        mount.activeCardUuid = event.cardUuid;
        mount.dropTarget = void 0;
        await pushTree(mount, dndTree(mount, model));
      },
      onDragOver: async (args) => {
        const event = targetPayload(args, mount, model);
        if (!validDragState(mount, event) || !event.toColumnUuid) return;
        mount.dropTarget = {
          columnUuid: event.toColumnUuid,
          placement: event.placement,
          ...event.anchorUuid ? { anchorUuid: event.anchorUuid } : {}
        };
        await pushTree(mount, dndTree(mount, model));
      },
      onDragCancel: async (args) => {
        const event = dragPayload(args, mount, model);
        if (!validDragState(mount, event)) return;
        mount.activeCardUuid = void 0;
        mount.dropTarget = void 0;
        await pushTree(mount, dndTree(mount, model));
      },
      onDrop: async (args) => {
        await commitDrop(mount, model, targetPayload(args, mount, model));
      }
    }
  );
}
function locate(model, columnUuid) {
  return model.columns.find((column) => column.uuid === columnUuid);
}
function cardIndex(model, columnUuid, cardUuid) {
  return locate(model, columnUuid)?.cards.findIndex((card) => card.uuid === cardUuid) ?? -1;
}
function isNoopPosition(model, event) {
  if (event.fromColumnUuid !== event.toColumnUuid) return false;
  const sourceIndex = cardIndex(model, event.fromColumnUuid, event.cardUuid);
  if (sourceIndex < 0) return true;
  if (event.placement === "first") return sourceIndex === 0;
  const anchorIndex = event.anchorUuid ? cardIndex(model, event.toColumnUuid, event.anchorUuid) : -1;
  if (anchorIndex < 0) return true;
  if (event.placement === "before") return sourceIndex === anchorIndex - 1;
  return sourceIndex === anchorIndex + 1;
}
async function commitDrop(mount, model, event) {
  mount.activeCardUuid = void 0;
  mount.dropTarget = void 0;
  if (!validDragState(mount, event)) return;
  if (!event.cardUuid || !event.fromColumnUuid || !event.toColumnUuid) return;
  if (!event.placement) return;
  const sourceColumn = locate(model, event.fromColumnUuid);
  const targetColumn = locate(model, event.toColumnUuid);
  const sourceIndex = cardIndex(model, event.fromColumnUuid, event.cardUuid);
  if (!sourceColumn || !targetColumn || sourceIndex < 0) return;
  if (event.anchorUuid === event.cardUuid) return;
  if (event.anchorUuid && cardIndex(model, event.toColumnUuid, event.anchorUuid) < 0) return;
  if (isNoopPosition(model, event)) return;
  try {
    if (event.placement === "first") {
      await logseq.Editor.moveBlock(event.cardUuid, event.toColumnUuid, { children: true });
    } else if (event.placement === "before" && event.anchorUuid) {
      await logseq.Editor.moveBlock(event.cardUuid, event.anchorUuid, { before: true });
    } else if (event.placement === "after" && event.anchorUuid) {
      await logseq.Editor.moveBlock(event.cardUuid, event.anchorUuid, { before: false, children: false });
    } else {
      return;
    }
  } catch (error) {
    console.error("Error moving block:", error instanceof Error ? error.message : String(error));
  } finally {
    await renderDndMount(mount.slot, mount.sourceBlockUuid).catch(() => {
    });
  }
}
async function renderMacro(payload) {
  const slot = textField(payload.slot);
  const name = textField(payload.name);
  const args = Array.isArray(payload.arguments) ? payload.arguments.map(String) : [];
  const type = args[0] ?? "";
  if (!slot || name && name !== "renderer" || !type) return;
  if (payload.phase === "unmount" || payload.unmounted === true) {
    mounts.delete(slot);
    return;
  }
  const sourceBlockUuid = textField(payload.blockUuid) || textField(payload.uuid);
  if (!sourceBlockUuid) return;
  try {
    if (type.startsWith(":kanbandnd_")) await renderDndMount(slot, sourceBlockUuid);
    else if (type.startsWith(":kanban_")) await renderStandardMount(slot, sourceBlockUuid);
  } catch (error) {
    console.error("kanban render failed", error instanceof Error ? error.message : String(error));
  }
}
async function refreshMountedBoards() {
  for (const mount of [...mounts.values()]) {
    try {
      if (mount.mode === "dnd") await renderDndMount(mount.slot, mount.sourceBlockUuid);
      else await renderStandardMount(mount.slot, mount.sourceBlockUuid);
    } catch {
    }
  }
}
function copyCandidates(blockUuid, occurrenceId) {
  const all = [...mounts.values()].filter((mount) => mount.lastModel);
  if (occurrenceId) {
    const exact = all.filter((mount) => mount.slot === occurrenceId);
    if (exact.length > 0) return exact;
  }
  const matching = all.filter((mount) => mount.sourceBlockUuid === blockUuid || mount.sourceUuids?.has(blockUuid) === true);
  matching.sort((a, b) => {
    if (a.mode !== b.mode) return a.mode === "dnd" ? -1 : 1;
    return 0;
  });
  return matching;
}
async function copyModelFromSource(sourceBlockUuid, occurrenceType) {
  const root = await readBlock(sourceBlockUuid, true);
  if (!root) return void 0;
  if ((occurrenceType ?? "").startsWith(":kanbandnd_")) {
    const columns2 = await createDndBoard(childEntities(root));
    return { occurrenceId: "", sourceBlockUuid, mode: "dnd", revision: 0, columns: columns2, cardWidth: 250, showRefresh: false };
  }
  const rootChildren = childEntities(root);
  const paramsBlock = rootChildren?.[0];
  const parameterChildren = paramsBlock ? childEntities(paramsBlock) : void 0;
  if (!paramsBlock || !parameterChildren) return void 0;
  const params = checkParams(blockText(paramsBlock));
  const dataType = params.data_type ?? "";
  let mode = "data";
  let columns;
  if (dataType === "tasks") {
    mode = "tasks";
    const markers = parameterChildren.map((child) => effectiveMarker(child));
    columns = markers.includes("TODO") || markers.includes("DOING") ? await createTaskBoard("TODO", "DOING", parameterChildren) : await createTaskBoard("NOW", "LATER", parameterChildren);
  } else if (dataType === "query-tasks") {
    mode = "query-tasks";
    columns = await createQueryBoard(parameterChildren[0] ? blockText(parameterChildren[0]) : "", sourceBlockUuid);
  } else if (dataType === "query") {
    mode = "query";
    columns = await createNormalBoardWithQuery(parameterChildren, sourceBlockUuid);
  } else {
    columns = await createNormalBoard(parameterChildren);
  }
  return {
    occurrenceId: "",
    sourceBlockUuid,
    mode,
    revision: 0,
    columns,
    cardWidth: positiveWidth(params.card_w) ?? 250,
    ...positiveWidth(params.board_w) === void 0 ? {} : { boardMaxWidth: positiveWidth(params.board_w) },
    showRefresh: false
  };
}
async function copyKanbanHtml(event) {
  const blockUuid = event.blockUuid ?? event.uuid ?? "";
  if (!blockUuid) return;
  const candidate = copyCandidates(blockUuid, event.occurrenceId)[0];
  const model = candidate?.lastModel ?? await copyModelFromSource(blockUuid, event.occurrenceType);
  if (!model) return;
  const html = boardHtmlDocument(model);
  if (!await writeClipboardText(html)) return;
  await notifyCopySuccess();
}
void logseq.ready(async () => {
  await logseq.Editor.onMacroRenderer(renderMacro);
  await logseq.App.onGraphChanged(() => refreshMountedBoards());
  await logseq.Commands.registerEditorCommand({ key: "kanban", label: "Kanban" }, async () => {
    const editingUuid = await logseq.Editor.checkEditing();
    if (!editingUuid) return [];
    return [{ kind: "insertText", text: `{{renderer :kanban_${editingUuid}}}` }];
  });
  await logseq.Commands.registerEditorCommand({ key: "kanban-dnd", label: "Kanban (DND)" }, async () => {
    const editingUuid = await logseq.Editor.checkEditing();
    if (!editingUuid) return [];
    return [{ kind: "insertText", text: `{{renderer :kanbandnd_${editingUuid}}}` }];
  });
  const contextRegistered = await registerCopyKanbanContextCommand((event) => copyKanbanHtml(event));
  if (!contextRegistered) {
    console.warn("Copy Kanban HTML is unavailable until the host block-context contribution lands");
  }
});
export {
  activate as run
};
