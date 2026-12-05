# AI assistant plugin design (draft for implementer)

## User-facing shape
- Toolbar icon entry opens the chat surface: large popup/window surface (fractional sizing precedent from markmap: width/height 0.x viewport, frameless or framed).
- Chat layout: scrolling message list (user right/plain, assistant left/markdown-ish), streaming assistant text updates in place, input box at bottom (Text_input with on_submit), multiline not needed v1.
- Context behavior: opening the surface captures a context snapshot, and submit uses that snapshot (explicit Refresh recaptures):
  - if blocks are selected (Editor.selected_blocks read service exists) → those blocks' content become the context, user asks about them
  - else if a question references the graph broadly → current page blocks tree (getCurrentPageBlocksTree exists) as context
  - v1 scope decision: context = selected blocks OR current page. No full-graph search retrieval yet (no query service? check read services for a query/search capability — if exists, use it for "graph chat" properly)
- Settings: apiKey (string), baseUrl (default https://api.openai.com/v1), model (default gpt-4o-mini), systemPrompt optional. OpenAI-compatible chat completions endpoint shape: POST {baseUrl}/chat/completions {model, messages, stream:true}.
- Streaming: host Network.fetchStream emits chunk events; plugin appends delta content (SSE parsing in pure JS — data: lines, JSON per line, choices[0].delta.content; [DONE] terminator). Update message state per chunk — respect invocation lifetimes (chunks arrive as events, fine).

## UI details
- Message list: keyed children per message id; streaming message updates its text content via state.
- Input cleared on submit; Enter submits.
- Context indicator: small line showing what context will be included ("N selected blocks" or "current page: X").
- Errors surface as assistant message with error text.

## Constraints
- 256KB source: no big deps needed — SSE parsing is trivial string work.
- API key in settings is user-owned; never log it.
- vite build per shared/vite.quickjs.config.mjs.
