# Pi Roam for Logseq Native

Follow the [installation guide](../logseq-agents/README.md) with bundle ID `pi-roam-logseq`. The client uses the official Pi Roam 1.11.0 Chord library. Use a compatible local server with an existing conversation.

Run `pi-roam start` and paste the local owner link into **Pi Roam**. For a specific server directory use `pi-roam start --dir /path/to/directory`. Each link works once. If you opened it in a browser, disconnected or closed the pane, request a fresh link. Keep this link private.

The plugin starts a bundled Node child process for its connection. The approved name `pi-roam-client` maps to this executable. The child handles sign-in, Chord WebSocket subprotocols, workspace discovery, recent history, live updates, submission and cancellation. It communicates with the plugin through newline-delimited JSON on private pipes and opens no listening port. Closing the pane terminates the child.

The view retains up to 200 recent entries within a bounded text budget. Sending while Pi is busy requests steering. **Stop** asks before aborting a turn. Start new sessions in Pi Roam and refresh the list in Logseq.
