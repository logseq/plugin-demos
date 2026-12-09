# Night Owl port notes

Source: `PaulNoth/logseq-night-owl-theme` `custom.css` (both light and dark
marketplace entries share one stylesheet; the portable port is a single
adaptive theme).

## Round-15 refinements

- `interaction.blockHighlight` now carries the exact upstream focus colors:
  light `#F0F0F0`, dark `#010d18` (previously the port used the property/elevated
  surface values `#F6F6F6`/`#0b2942`).
- `typography.sidebarItem.size` pins the upstream sidebar link size of 13px.
  The host compiles it to `--lx-sidebar-item-size` and the left sidebar's
  page/navigation links consume it through a var fallback chain that costs
  nothing when a theme does not define it.
- Dark sidebar text `#89a4bb` was already exact through `colors.text.sidebar`;
  light sidebar surfaces use `colors.surface.raised`/`selected` (`#F0F0F0` /
  `#d3e8f8`), matching the upstream sidebar background and hover wash roles.

## Documented non-portable remainder

- `font-kerning: auto` on sidebar links — the token model has no kerning
  property and the portable text pipeline does not expose one.
- Sidebar link hover foreground (`#d2dee7` dark) and exact hover background
  selectors — the vocabulary has no sidebar-item hover-state color tokens;
  hover washes follow the host's shared interaction colors.
- Header link/button selector colors (`.cp__header a` treatments), the
  external-link Tabler glyph `:before` injection, inline-code padding/radius/
  border geometry, `h1.title` weight 500 with `text-decoration:none`, and the
  per-selector remainder documented in the audit — all require selector-level
  CSS the semantic token model deliberately does not express.
