# Intelligent UI

The default package groups results by page locally. It requests no AI access.
Follow the [build and installation instructions](../README.md#building).
For sibling checkouts, run `LOGSEQ_LIBS="$(cd ../../logseq/libs && pwd)" npx vite build` from this directory.

In a block, enter `{{renderer :intelligent-ui, (task TODO)}}` or substitute
the body of a simple query. Broad text searches can match the query block
itself. Refresh reruns the query.

The full result must fit the host query limit. Use Next and Previous to browse groups of 20 matches. Titles show up to 240 code points.

## Optional topic grouping

Use a host and SDK with the ChatGPT capability from
[logseq/logseq#15565](https://github.com/logseq/logseq/pull/15565). Rebuild against that SDK and package `manifest.chatgpt.json` as `manifest.json` beside the rebuilt module. Install the optional desktop helper described in
the SDK guide and enable plan usage in Settings → AI. Group with ChatGPT
opens an editable prompt containing indexed titles from the displayed page only. Review before sending.
Group by page restores the local view.
