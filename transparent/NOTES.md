# Logseq Transparent port notes

Source: `vivanotica/logseq-transparent` at `cf9e5031a72248ae93a4ed9b04aed8dc93124b2d` (`custom.css`). The package license is GPL-3.0-only; the source `LICENSE` is included.

## Port accounting

The merged light and dark token trees each contain 106 validator schema leaves. Two of those leaves are 12-step scales, so this is 104 scalar token leaves plus 24 scale steps (128 scalar values) per mode. The shared tree contributes 24 leaves. The most important ported values are the two neutral/neutralAlpha ramps, translucent surface roles, accent-derived interaction mixes, editor/table/property colors, title and heading tracking, content and sidebar widths, radii, scrollbar width, scene paint, material opacity/backdrops/shadows, and motion duration/entrance policy.

The dropped count below counts numbered source behaviors, not raw CSS declarations. Several are partially approximated by semantic tokens; the exact selector- or pseudo-element-level behavior is what is dropped.

## Compositor representation

Transparency is represented directly rather than emulated with opaque colors:

- `scene.canvas` carries the opaque light/dark canvas colors.
- `scene.wallpaper` carries the cover/center wallpaper paint, 24px blur and 36px overscan.
- `scene.veil` carries the fixed dimming wash.
- Semantic surfaces and materials carry alpha-bearing hex colors.
- `materials.header` uses a 2px backdrop blur; `materials.sidebar` uses brightness 0.96; floating materials use 18px blur and saturation 1.3; `materials.overlay` uses the 4px scrim blur.
- Floating materials include fallback colors and the 0/18/54 floating shadow, so hosts can reduce or disable backdrop filtering without losing legibility.
- Accent-dependent washes use closed `mix` expressions against `colors.accent.primary`, preserving the source theme's use of the user's active accent.

## Dropped source behaviors

1. The named primary family Inter. The font grammar admits a bundled asset or one generic fallback, but not an unbundled family chain. `system-ui` is the portable approximation of the source's platform/system fallback chain.
2. The dark wallpaper's two additional radial orange/green highlight layers, their positions, and the exact 135-degree linear-gradient geometry. The base three-stop linear wallpaper is retained, but the portable gradient type has no angle or multi-layer compositing.
3. The wallpaper's `scale(1.02)` transform. The negative overscan is represented; the additional scale factor is not a token.
4. The exact header gradient, whose color stops are computed from the live sidebar width and change alpha across the header. The port uses a single translucent header material plus `headerSidebarBlend: "gradient"` as the semantic approximation.
5. Sidebar group-header multi-stop gradients, their inset highlight/shadow pair, and the separate sticky/scrolled solid-header treatment.
6. The selected block's 3px inset accent edge at 72% alpha. The 1% accent block-highlight wash is represented.
7. The bullet hover halo (`0 0 0 4px` accent wash) and scale transform. The accent hover color is represented.
8. Link underline metrics (`text-underline-offset: .18em`, `text-decoration-thickness: .08em`). Only the underline style variant is portable.
9. Exact page/property spacing: `clamp(1.5rem, 4vh, 3rem)` page top padding, distinct page versus block property padding, and two-dimensional padding shorthand.
10. Table-aware conditional width through `:has(.ls-table)` and `calc(100vw - sidebar - 36px)`.
11. Responsive media-query restructuring at 900px and 600px: the 760px content cap, 19px mobile blur, 13px mobile radius, alternate mobile header paint, mobile padding, and mobile duration change.
12. Per-element motion transforms: press scale 0.94/0.98, card hover `translateY(-1px)`, bullet scale 1.08, and suppression of those transforms on small screens.
13. The exact `cubic-bezier(.16,1,.3,1)` easing curve and the exact translate-plus-scale keyframe geometry. The bounded `emphasized` easing and `scale-fade` entrance are approximations.
14. Browser scrollbar pseudo-element geometry, including the rounded padding-box thumb and border inset. Width and colors are represented.
15. Variant-specific button treatment, especially the primary button's colored shadow and the different transparent/control backgrounds by location. The generic button/input materials cannot express those per-variant rules.
16. Author-controlled high-contrast media overrides for stronger borders/text. This must be host accessibility policy rather than theme CSS; the ordinary contrast values remain ported.
17. DOM-specific transparency resets on intermediate containers. They should be unnecessary when the host owns material compositing, but there is no portable per-container selector equivalent.
18. Property key weight 620. As in the iA Writer port, `typography.property.keyWeight` is validated as a bounded unitless number rather than a 100-900 font weight, so the source weight is omitted rather than reinterpreted.
19. Sidebar item font weight 400. The validator exposes only `typography.sidebarItem.size`, with no weight field.

`body::before` and `body::after` are not portable as author-controlled pseudo-elements. Their visual roles are represented semantically by `scene.wallpaper` and `scene.veil` rather than dropped outright. The `@supports` fallback branch is likewise represented by material `fallbackColor` values instead of a runtime feature query.
