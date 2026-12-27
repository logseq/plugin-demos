# Rex for Logseq Native

Follow the [installation guide](../logseq-agents/README.md) with bundle ID `rex-logseq`. The Pi build is unnecessary. The client was tested with Rex 1.0.1.

Open **Rex** and connect to list existing sessions. Choose a placed terminal block. **Send** runs the line in that terminal and **Stop** asks before sending Ctrl+C. The viewer shows plain terminal output, including prompts and command echoes. It does not emulate a PTY or infer chat roles.

The plugin calls the approved Rex CLI directly. It uses `ls`, `block ls`, `events`, `capture`, `send` and `send-key`. The separate `rex-capture` rule points to the same binary and bounds the returned snapshot. Closing the pane releases the local reader and leaves the terminal running.
