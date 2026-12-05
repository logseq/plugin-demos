# Link Preview portable v1 notes

Implemented plugin-side: htmlparser2 metadata extraction, title/description/cover/favicon precedence, in-memory caching, exact card sizing rules, debounced-hover consumption, inline `{{renderer :linkpreview,URL}}` cards, and both upstream slash commands.

Documented v1 simplifications and unavoidable portable-platform deltas:

- Direct audio/video URLs render as metadata cards with click-through links; media playback embedding is not part of the declarative portable vocabulary.
- SSRF/LAN policy remains whatever the host network broker enforces; the manifest uses wildcard domains as authorized for v1.
- The elaborate lease/consent system is not reproduced; ordinary manifest network capability enforcement is used.
- Static cards use persistent Logseq hiccup markup rather than upstream executable raw HTML with inline event handlers. Executable HTML is outside the portable plugin security model.
- QuickJS has no timer primitive. The host link-hover input event is therefore the debounced 200 ms hover-intent edge; composition and visibility state remain plugin-side.
- There is no portable toast API yet. Invalid slash-command input logs the exact upstream warning rather than displaying a toast.
- Metadata uses the progressive `Network.fetchStream` path (1 MiB stream budget; chunk segmentation is host-defined and may coalesce) rather than the bounded one-shot bridge response (24 KiB). Extraction is truncation-tolerant, stops consuming input once the document head closes, and completes the card at that point instead of waiting for large bodies such as github.com to drain through the serialized event runtime.
- Stream completion is never awaited inside the invocation that started the fetch. Stream notifications are delivered as later network event invocations, which the serialized QuickJS runtime cannot run while an earlier invocation is still open — awaiting the stream therefore deadlocks and the invocation dies at the 10 s wall-clock budget as Resource_limit, closing the plugin runtime for the session. Hover, macro and static-insert consumers all start the stream fire-and-forget and continue the work (tree push, marker replacement) inside the completion callback's own network event invocation, the same pattern ai-assistant uses.
- Cache hits are the inverse lifecycle case: they complete synchronously inside the caller's current invocation rather than a later network event. The hover consumer explicitly awaits only that synchronous cache-completion promise, keeping the invocation open while the card tree serializes and reaches the host. It still never awaits an uncached network fetch. QuickJS has no timer primitive, so there is no plugin-side timeout that can rescue a completion whose host invocation has already retired.
- Conversion uses the configured editor `replaceBlock` transaction rather than an imperative write to the active editing block; the slash trigger is host-reserved menu input: editing reads see it removed, while validation and replacement remain one coherent editor transaction.
  As a defensive boundary for the serialized portable invocation, validation also accepts the same bare URL when only the residual slash-filter token is still physically attached; arbitrary surrounding prose remains invalid, matching the upstream bare-URL rule.
