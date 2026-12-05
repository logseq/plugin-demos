# Link Preview portable v1 notes

Implemented plugin-side: htmlparser2 metadata extraction, title/description/cover/favicon precedence, in-memory caching, exact card sizing rules, debounced-hover consumption, inline `{{renderer :linkpreview,URL}}` cards, and both upstream slash commands.

Documented v1 simplifications and unavoidable portable-platform deltas:

- Direct audio/video URLs render as metadata cards with click-through links; media playback embedding is not part of the declarative portable vocabulary.
- SSRF/LAN policy remains whatever the host network broker enforces; the manifest uses wildcard domains as authorized for v1.
- The elaborate lease/consent system is not reproduced; ordinary manifest network capability enforcement is used.
- Static cards use persistent Logseq hiccup markup rather than upstream executable raw HTML with inline event handlers. Executable HTML is outside the portable plugin security model.
- QuickJS has no timer primitive. The host link-hover input event is therefore the debounced 200 ms hover-intent edge; composition and visibility state remain plugin-side.
- There is no portable toast API yet. Invalid slash-command input logs the exact upstream warning rather than displaying a toast.
- Metadata uses the progressive `Network.fetchStream` path (1 MiB stream budget, 8 KiB event chunks) rather than the bounded one-shot bridge response (24 KiB). Extraction is truncation-tolerant and stops consuming input once the document head closes, so real-world pages with late OpenGraph tags (for example github.com) still parse.
- Conversion uses the configured editor `replaceBlock` transaction rather than an imperative write to the active editing block; the slash trigger is host-reserved menu input: editing reads see it removed, while validation and replacement remain one coherent editor transaction.
