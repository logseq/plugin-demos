# Plugin-owned local agent clients

## Goal

Open Rex terminals and Pi Roam conversations in Logseq Native using the same session rail, conversation area and bottom composer. Keep product protocols out of Logseq. Preserve existing Herdr and HTTP clients.

## Plan

1. Define the SDK contract and verify the existing QuickJS host, package grants, Rex CLI and Pi Roam Chord contracts. Use one bidirectional channel with typed events, per-plugin ownership, bounded queues and teardown. Treat subprocess access as an explicit local permission.
2. Implement and test Native process and WebSocket transports, broker authorization, and SDK bindings. Match a named executable and argument template against local approval, never invoke a shell. Restrict WebSockets to approved loopback endpoints for this release. Deny missing grants and unknown handles.
3. Register providers in plugin code. Isolated QuickJS contexts cannot share a JS Map. Use a shared registry and client bundled with each independent plugin and an optional combined entry. Keep drafts per target, discard stale replies, stop subscriptions on hide or dispose, and never resend on reconnect.
4. Implement Rex using explicit block IDs, CLI reads, event notifications and input. Implement Pi Roam using actual Chord messages with authenticated session discovery, transcript updates, send and stop. Do not infer assistant messages from a terminal.
5. Verify with strict TypeScript, native build and broker tests, real subprocess and socket fixtures, packaged pane lifecycle tests and disposable provider integrations. Record limits and installation steps. Do not touch existing user sessions or sign-ins.

## Work ownership

Freeze the public data types first. Native transport files, shared protocol and SDK, and provider adapters can then progress independently. Serialize changes to host registration and generated bundles. Test each layer before integrating it into a plugin.
