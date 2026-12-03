// Logseq webview-island plugin SDK shim.
//
// The typed broker protocol over postMessage — same numeric op/payload
// encoding as the QuickJS bridge (deps/ui/src/contracts/plugin_protocol.ml).
// Plugin bundles import this module and never write postMessage payloads
// by hand. See docs/agent-guide/proposed/architecture/2026-12-04-webview-island-plugins.md.

export function createPlugin(pluginId) {
  let seq = 0;
  const pending = new Map();
  const eventListeners = { graph: new Set(), theme: new Set(), settings: new Set() };

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (!data || data.ns !== "logseq-plugin") return;
    if (data.type === "reply") {
      const entry = pending.get(data.id);
      if (entry) {
        pending.delete(data.id);
        if (data.ok) entry.resolve(data.value);
        else entry.reject(new Error(typeof data.value === "string" ? data.value : "plugin-error"));
      }
    } else if (data.type === "event") {
      const set = eventListeners[data.event];
      if (set) set.forEach((cb) => {
        try { cb(data.args); } catch (e) { console.error(e); }
      });
    }
  });

  function request(op, payload) {
    return new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      window.parent.postMessage(
        { ns: "logseq-plugin", type: "request", plugin: pluginId, id, op, payload }, "*");
    });
  }

  function subscribe(name) {
    // the slot half of the quickjs encoding is meaningless on this
    // transport; the host substitutes the subscription identity
    return request(45, [name, 1]);
  }

  // announce the bridge — the host binds replies to this frame's source
  window.parent.postMessage({ ns: "logseq-plugin", type: "ready", plugin: pluginId }, "*");

  const uuidRef = (uuid) => ({ uuid });

  return {
    // ---- editing / graph reads ----
    getEditingContext: () => request(0, []),
    getEditingState: () => request(2, []),
    getCurrentBlock: () => request(3, []),
    getCurrentPage: () => request(4, []),
    getBlock: (uuid) => request(5, [uuidRef(uuid)]),
    getPage: (nameOrUuid) => request(6, [typeof nameOrUuid === "string" && nameOrUuid.length === 36 ? uuidRef(nameOrUuid) : nameOrUuid]),
    getBlockTree: (uuid) => request(23, [uuidRef(uuid)]),
    getPageBlocksTree: (name) => request(16, [name]),
    getBlockChildren: (uuid) => request(17, [uuidRef(uuid)]),
    getBlockProperties: (uuid) => request(11, [uuidRef(uuid)]),
    getCurrentPageBlocksTree: () => request(27, []),
    getSelectedBlocks: () => request(28, []),
    getTodayPage: () => request(31, []),
    getAllPages: () => request(32, []),
    query: (text, inputs = []) => request(7, [text, inputs]),
    getHostInfo: () => request(43, []),
    log: (level, text) => request(8, [level, text]),

    // ---- navigation ----
    navigatePage: (titleOrUuid) =>
      request(41, [titleOrUuid.length === 36
        ? { kind: "page", uuid: titleOrUuid } : { kind: "page", title: titleOrUuid }]),
    navigateBlock: (uuid) => request(41, [{ kind: "block", uuid }]),
    navigateJournal: (date) => request(41, [{ kind: "journal", date }]),
    openSidebarPage: (titleOrUuid) =>
      request(42, [titleOrUuid.length === 36
        ? { kind: "page", uuid: titleOrUuid } : { kind: "page", title: titleOrUuid }]),
    openSidebarBlock: (uuid) => request(42, [{ kind: "block", uuid }]),

    // ---- mutations ----
    insertBlock: (siblingUuid, text, options = {}) =>
      request(12, [uuidRef(siblingUuid), text,
        options.position === "before" ? { before: true } : { sibling: true }]),
    updateBlock: (uuid, text) => request(13, [uuidRef(uuid), text, {}]),
    createPage: (title) => request(20, [title, {}]),

    // ---- assets (graph assets/ tree) ----
    writeAsset: (path, data, encoding = "utf8") => request(50, [path, encoding, data]),
    readAsset: async (path) => {
      const value = await request(51, [path]);
      return value === null ? null : value; // {encoding, data} or null
    },
    listAssets: (path = "") => request(52, [path]),
    deleteAsset: (path) => request(53, [path]),

    // ---- events ----
    onGraphChanged: async (cb) => {
      if (eventListeners.graph.size === 0) await subscribe("graph");
      eventListeners.graph.add(cb);
      return () => eventListeners.graph.delete(cb);
    },
    onThemeChanged: async (cb) => {
      if (eventListeners.theme.size === 0) await subscribe("theme");
      eventListeners.theme.add(cb);
      return () => eventListeners.theme.delete(cb);
    },
    onSettingsChanged: async (cb) => {
      if (eventListeners.settings.size === 0) await subscribe("settings");
      eventListeners.settings.add(cb);
      return () => eventListeners.settings.delete(cb);
    },
  };
}
