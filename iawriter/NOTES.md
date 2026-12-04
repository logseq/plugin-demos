# iA Writer port notes

Source: `rsomani95/logseq-iawriter-theme` at `bc64a9002d8b40a1f4708b274f1b4c9db5e34043` (`themes/ia-writer-light.css`, `themes/ia-writer-dark.css`, `themes/shared.css`, `themes/fonts.css`). The source MIT license is included as `LICENSE.md`.

## Font assets and licenses

All twelve upstream WOFF2 files are copied into `fonts/`: four Quattro faces, four Duo faces and four Mono faces. The document declares twelve corresponding font assets plus the two upstream `iawriter-mono` alias faces; the aliases reference the existing Mono regular/bold files, so no duplicate bytes are stored. The faces are under the SIL Open Font License 1.1 with Reserved Font Name "iA Writer"; the required per-family license texts are included as `fonts/LICENSE-Quattro.md`, `fonts/LICENSE-Duo.md` and `fonts/LICENSE-Mono.md`.

The body role uses the Duo regular asset and the code role uses the Mono regular asset. The bold and italic faces share the same family names, so a host that registers all declared assets can resolve weight/style variants normally.

## Port accounting

The merged light and dark token trees each contain 101 validator schema leaves. Three of those leaves are 12-step scales, so this is 98 scalar token leaves plus 36 scale steps (134 scalar values) per mode. The shared tree contributes 25 leaves. The port covers the complete neutral and neutralized accent ramps, all twelve accent-alpha washes, state/selection/block-highlight colors, neutral link/ref/tag treatment, editor/caret/mark/checkbox colors, property colors and typography, table colors, 18px/1.7 body typography, 30px title size, heading metrics, content widths, quiet radii, and the quiet property-pill variant.

The dropped count below counts numbered source behaviors, not raw CSS declarations. Several are partially approximated by semantic tokens; the exact selector- or host-integration-level behavior is what is dropped.

## Dropped source behaviors

1. Quattro as the intermediate body fallback between Duo and `ui-monospace`. A font role accepts one asset plus one generic fallback, so the body is Duo plus `system-monospace`. Quattro assets are still bundled and registered, but the three-family ordered chain cannot be represented.
2. `font-display: swap` metadata. The font asset grammar carries family/path/weight/style only.
3. Property key weight 400. `typography.property.keyWeight` is validated as a bounded unitless number from 0 to 16 rather than a 100-900 font weight, so the source weight cannot be encoded faithfully and is omitted rather than silently reinterpreted.
4. The selector-level editing/preview line-height parity rules for textareas and `#mock-text`. The theme supplies 18px and 1.7; making editing and preview agree is host renderer correctness.
5. Bullet and task-status optical centering geometry derived from the fixed 24px host control boxes. The design document classifies this as host metric-derived alignment, not theme data.
6. Per-heading size control, including the H1 cap at the 30px page-title size. The heading role has line-height/weight/tracking but no per-level sizes.
7. Removal of the stock H1/H2 bottom rule. There is no heading-border token or variant.
8. The `.02em` letter spacing on tags and block references. There is no small-metadata/editor-entity tracking role; body tracking intentionally remains normal.
9. The partial neutral-alpha customization. The source changes only neutral alpha steps 4 and 8, while the validator requires a complete twelve-step `neutralAlpha` array. The visible guide, bullet-ring/border and focus values are carried by semantic color tokens instead of inventing the other ten steps.
10. The exact header split in which the full header is transparent but only its right `.r` segment paints over scrolling content. Transparent/no-shadow header material is represented; the width-aware segment geometry is host layout.
11. Exact quiet-caption implementation details for block-below properties: removal of the capsule pseudo-element, control-specific radii, inset focus rings and per-control hover geometry. `propertyPill: "quiet"` plus the property colors and interaction washes carry the semantic result.
12. Distinct command-palette mouse-hover, keyboard-highlight and selected-row semantics beyond the generic hover/active interaction tokens.
13. Shui/Tailwind implementation aliases (`--ia-accent`, `--ia-muted`, HSL channel triples) and per-component variable re-pinning. These are host implementation details; the neutral color outcomes are represented semantically.
14. Table-specific link/tag opacity and selector overrides. Global neutral link/tag colors are represented, but table-cell-specific opacity is not.
15. The third-party focus-mode plugin contract `--ls-focus-caret-color`. The azure editor caret and 2px code caret are portable; plugin-specific integration is not theme data.

The exact 28px property line box is represented as the equivalent unitless ratio `1.8667` at the tokenized 15px property size. The single muted underline treatment for normal, external, page and block references is represented by `linkDecoration: "underline"` plus the neutral decoration colors; only selector-specific double-border removal details are outside the model.
