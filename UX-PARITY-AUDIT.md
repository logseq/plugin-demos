# Ported Plugin UX Parity Audit

Date: 2026-12-05  
Scope: analysis only; no build or implementation.  
Ported sources: this repository (`mark-map`, `journals-calendar`, `tags`, `bullet-threading`, `night-owl`, `transparent`, `iawriter`, `link-preview`).  
Original sources inspected: upstream repositories listed below, cloned read-only for the audit.

| Plugin | Original repository / revision inspected |
| --- | --- |
| Mark Map | `vipzhicheng/logseq-plugin-mark-map`, `ffdcfc5` |
| Journals Calendar | `xyhp915/logseq-journals-calendar`, `1c919b1` |
| Tags | `gidongkwon/logseq-plugin-tags`, `a705f79` |
| Bullet Threading | `pengx17/logseq-plugin-bullet-threading`, `391c105` plus current CDN `bullet_threading.css` |
| Night Owl | `PaulNoth/logseq-night-owl-theme`, `b3adb9d` |
| Transparent | `vivanotica/logseq-transparent`, `cf9e503` |
| iA Writer | `rsomani95/logseq-iawriter-theme`, `bc64a90` |
| Link Preview | `pengx17/logseq-plugin-link-preview`, `968a730` / tag `v2.3.0` |

## Reading guide and severity scale

The user requirement is literal visual parity: **every ported plugin should match its original one-to-one in fine detail**, including header toolbar icon style/size/color, placement, control positioning, visual styling and interactions. In practice the portable host intentionally normalizes some surfaces. This audit therefore separates:

- **Original parity**: does the ported plugin look and behave like the upstream plugin?
- **Native-system alignment**: does the portable host render plugin chrome consistently with the new native shell?

Severity:

- **Critical** — a main entry point or core interaction is absent or materially wrong.
- **High** — visible at first use or changes primary layout/interaction.
- **Medium** — noticeable mismatch in styling, dimensions, states or secondary controls.
- **Low** — exactness/implementation detail unlikely to be noticed without source comparison.
- **Match / intentional** — parity is close, or the port deliberately uses host-native behavior and the mismatch is architectural rather than accidental.

## 0. Header/toolbar baseline: original web shell versus portable native shell

This baseline matters because two requirements pull in different directions. A plugin contribution cannot simultaneously be pixel-identical to the legacy original plugin and pixel-identical to the current native system buttons if those two systems differ.

| Element | Original web shell exact spec | Portable native shell current spec | Implication |
| --- | --- | --- | --- |
| Plugin item host API | Plugin supplies arbitrary HTML through `logseq.App.registerUIItem('toolbar'/'pagebar', { template })`; usually `<a class="button">…</a>` | Plugin supplies declarative metadata through `registerToolbarItem({key,label,icon})`; host owns the control | Arbitrary HTML/CSS transforms and text-only items are no longer available unless explicitly represented in the portable API |
| Original button layout | `.cp__header .button`: `h-8` (32px), `px-2.5` normally 10px, `py-1`, `rounded-md`; `.ui-items-container .button` overrides to `w-auto py-0 px-1.5`, i.e. auto width, horizontal padding 6px, vertical padding 0. Source: `frontend/components/header.css` | Native `icon_button` uses `width:32`, `height:32`, `padding:4`, radius token equivalent to 6px. Source: `deps/ui/src/shared/ui_components.ml` and `deps/ui/src/sidebar/left_sidebar_view.ml` | **Not exact.** Portable buttons are square 32×32 with 4px padding; legacy plugin buttons were auto-width, typically 32px high with 6px horizontal padding |
| Original glyph sizing | `.cp__header .button .ti, .tie` = `text-[20px]`; `.button.icon` itself is `w-8 h-8 p-1` | Host icon glyph is rendered by the native icon component; the chrome comment says 20px glyph, but construction uses the same icon component used elsewhere. Exact rasterized size should be visually verified | Mostly aligned conceptually, but exact glyph metrics need a screenshot check |
| Original opacity/color | `.button` opacity `.90`, hover `1`, active `.8`; color inherited from header; hover background `var(--lx-gray-03, var(--ls-tertiary-background-color, var(--rx-gray-03)))` | Native ghost button opacity `.70`, hover/pressed `1`; transparent background; hover background `hsl(var(--secondary) / 0.7)`; hover foreground `hsl(var(--foreground))` | **Portable does not match the legacy original chrome exactly**; it deliberately matches native ghost system buttons. Opacity is visibly dimmer (.7 vs .9) |
| Native portable toolbar rendering | n/a | `left_sidebar_view.ml` creates one `Ui_components.icon_button` per contribution: ghost variant, icon size variant `icon`, width 32, height 32, centered, fallback icon `puzzle`; click dispatches `invoke_chrome_toolbar_click` | Toolbar icon **style family** is correctly system-aligned in the portable host. Per-plugin gaps are mainly icon asset/name, missing items, or semantic transforms |
| Portable popup defaults | Original plugins compute their own fixed positions from DOM rects | Unsized portable popups default to width 300px and open below their toolbar target (`side: below`, `align: end`, `offset: 4`); framed popup gets padding 8, border 1, radius 8, primary background, shadow `0 10px 15px -3px rgb(0 0 0 / .2), 0 4px 6px -4px rgb(0 0 0 / .2)`; frameless has no frame padding/border/radius. Fractional width/height are viewport fractions centered in the window | Original exact positioning is generally lost unless the host popup model can express it |

**Conclusion on the user’s toolbar question:** portable plugin toolbar buttons *do* use the same native control family as native system buttons: 32×32, ghost, radius 6, opacity .7→1, native hover background. They do **not** pixel-match the legacy web plugin buttons: legacy width was auto, horizontal padding 6px, glyph 20px, base opacity .9. Therefore the correct implementation target should be “native-system aligned unless the original plugin deliberately customized the item”; original-specific customizations (flipped Markmap icon, text `#` Tags icon, second Calendar button) still need portable support.

---

## 1. Mark Map

Ported source: `mark-map/main.ts`. Original source: `src/main.ts`, `src/App.vue`, `src/views/Markmap.vue`, `src/components/ControlPanel.vue`, `src/components/Pen.vue`.

| Element | Original exact spec | Ported current state | Gap severity |
| --- | --- | --- | --- |
| Entry chrome placement | `logseq.App.registerUIItem('pagebar', …)` — not toolbar. Template is `<a class="button" data-on-click="openMindMap" title="Open mindmap mode" style="transform: scale(-1, 1);"><i class="ti ti-tournament"></i></a>` | `registerToolbarItem({ key:'mark-map', label:'Open mindmap mode', icon:'tournament' }, openMap)`; host places it in the portable toolbar | **High**. Same semantic Tabler icon name, but original is in the pagebar and horizontally flipped with `scale(-1,1)`. The portable API currently cannot express icon flip; placement is also different |
| Entry icon size/color | No custom size/color; inherits legacy `.button`: 32px high, auto width in ui-items container, 6px horizontal padding, `.ti` 20px, base opacity .9, hover 1, normal system foreground | Native 32×32 ghost button, 4px padding, opacity .7, hover 1, system/native foreground | **Medium**. Native-system aligned but not legacy-original exact. Missing flip is more visible than metrics |
| Primary commands | Command palette `Open Markmap`, keybinding default `ctrl+m ctrl+m`; command palette `Open Full Markmap`, keybinding default `ctrl+alt+shift+m ctrl+alt+shift+m`; slash command `Markmap`; block context-menu item `Markmap` | One shortcut `ctrl+alt+m`; command palette `Markmap: open mindmap mode`; editor command `Markmap: open mindmap mode`; no Full Markmap command and no block context menu item | **Critical** for entry-point parity. Labels, bindings and command inventory differ |
| Main surface chrome | `logseq.setMainUIInlineStyle({position:'fixed', zIndex:1000})`; app root is full-screen (`h-screen`); SVG `class="w-11/12 h-5/6"`; optional `bg-opacity-90 dark:bg-opacity-90 backdrop-blur-sm` | `ui.popup({key:'main', title:'Markmap', width:1, height:1, chrome:'frameless'})`; host makes a full viewport centered frameless popup | **Medium/High**. Similar immersive effect, but host popup lifecycle/placement and no backdrop blur/90% tint make it visually different |
| Control-panel trigger | Bottom-left trigger: `absolute left-0 bottom-0`, transparent variant/size, approximately `h-12 w-12`, custom `ListIcon` asset | Bottom-leading text hamburger `☰`, size 16, ghost padding 8 | **Medium**. Position is close, but original is a 48×48 icon-only control with a custom list glyph |
| Control menu surface | Dropdown `w-56` = 224px, `ml-4`; content `min-w-32`, rounded-md (6px), border `slate-200` / dark `slate-800`, `bg-white` / dark `slate-950`, padding 4, `shadow-md`, animated open/close | Custom portable tree: padding 8, `background:theme.bg`, border width 1 using `theme.fg`, radius 6, host shadow; width determined by content/host rather than exactly 224px | **High**. Exact colors/border/width/padding differ; border uses foreground color rather than subtle slate border |
| Control menu header | Label `Control Panel` is `text-xl` (20px) and includes `Free` badge: rounded-md, `#f2f2f7`, padding `8px 4px`, inner text `text-sm font-bold` | Title is 13px semibold; Free badge deliberately omitted per port comment | **Medium**. Text hierarchy and badge visibly absent |
| Menu items | Items exactly include Prev Page (`mod+[`), Next Page (`mod+]`), Page View (`!`), Namespace View (`@`), Reference View (`#`), Pen (`mod+p`), Save as PNG, Save as SVG, Settings, Help (`?`), Quit (`q`) | Most same labels/actions exist, but Settings is intentionally omitted and keyboard shortcut inventory/help is substantially reduced | **High** because Settings/Help are visible menu entries in original |
| Markmap rendering | Uses real `markmap-view`/`markmap-lib` rendering: rich Markdown/HTML nodes, collapse behavior, curved links, exact layout, autofit, optional images and LaTeX replacement | Custom native tree renderer: plain text, ellipsization, simplified edges/layout and interaction | **Critical** for visual parity. Even when controls match, the central mind-map visual is fundamentally different |
| Theme swatches | Rail `absolute left-4`, opacity 0→100 on hover, vertical `gap-2`; swatches `w-4 h-4` = 16px, rounded-full, `shadow-2xl`; random/reset icons `h-4 w-4` | Left rail opacity 0→1 on hover, 16px circles; approximately same diameter and disclosure behavior | **Low/Match**. Close visual parity; exact shadow and random/reset glyph details differ |
| Zoom controls | Real `markmap-toolbar` injected with absolute `bottom:.5rem`, `right:.5rem`, `display:flex`, `flexDirection:column`, `rowGap:2px`; actions zoomIn/zoomOut/fit using toolbar assets | Bottom-trailing vertical host column with text glyphs `+`, `−`, `⭢`, padding 8 | **Medium**. Same function cluster, different visual asset, spacing and exact placement |
| Pen toolbar | Full-width bottom bar (`absolute bottom-0`, `bg-gray-900/20`, z50). Inner controls `px-6 p-2`, wrapping, `gap:.5`. Buttons include undo/redo/clear, arrow/stylus/draw/line/rect/ellipse/eraser, 8 colors, white/black background toggles, range input min1 max10 step.5 value5, solid/dashed/dotted styles, close; custom pencil cursor SVG | Single row with hardcoded `#1f293755`, small subset of textual drawing controls | **Critical** for pen-mode parity; exact toolbar inventory and visuals are far from original |
| Help surface | Modal help dialog enumerates extensive Markmap and pen shortcuts (fit/collapse levels, panning, focus, pen commands) | Help menu item/content not equivalent; most shortcuts are unavailable | **High** |
| Settings UI | Rich schema: theme enum; blurred background; node anchor; node anchor icon default `🟢`; autofit default true; LaTeX replacement; sync collapsed state; color freeze level 0–10; disable shortcuts; render images; max/min image size | Only one schema setting, `markmapTheme` | **Critical** for settings parity |

**Markmap verdict:** the toolbar icon is close in semantic name and now system-aligned, but the central renderer, command inventory, settings and pen mode are major parity gaps. The most visibly wrong chrome detail is the unflipped `tournament` icon.

---

## 2. Journals Calendar

Ported source: `journals-calendar/main.ts`. Original source: `src/main.js`, `src/App.vue`, `src/utils.js` plus `v-calendar@3.1.2` CSS.

| Element | Original exact spec | Ported current state | Gap severity |
| --- | --- | --- | --- |
| Calendar toolbar item | `registerUIItem('toolbar', key:'open-calendar')`; template `<a class="button" id="open-calendar-button" data-on-click="openCalendar" data-rect><i class="ti ti-calendar-event"></i></a>` | `registerToolbarItem({key:'open-calendar', label:'Open calendar', icon:'calendar'})` | **High**. Exact original glyph is Tabler `calendar-event`, not generic `calendar`. No custom DOM id or rect capture. Host-native size/color are correct for the new shell but not exact legacy `.button` |
| Today toolbar item | If `showTodayBtn` true (default true), second toolbar item key `goto-today`, title `Today's journal`, icon `<i class="ti ti-edit-circle">` | Setting `showTodayBtn` exists and `jumpToToday` exists, but no second toolbar item is ever registered | **Critical**. A default-visible original toolbar control is absent |
| Open popup positioning | Main UI fixed `zIndex:11`; inner calendar absolutely positioned at `top = buttonRect.top + 30px`, `left = buttonRect.left - 115px`, then `transform:translateY(5px)` | Host popup default: width 300px, anchored below toolbar target, end-aligned with 4px offset | **High**. Placement and width behavior differ; original intentionally offsets left by 115px so calendar is centered around the button |
| Calendar dimensions | v-calendar: pane `min-width:250px`; weeks `min-width:232px`, padding 6px; header height30 margin-top10 horizontal padding10; day cells `min-height:32px`; day content 28×28px/line-height28, font size `--vc-text-sm`, weight medium, radius full | Host-rendered grid: padding4, grid gap2, 13px day numbers; dimensions controlled by host layout rather than v-calendar metrics | **High**. Core calendar geometry is visibly different |
| Navigation header | v-calendar prev/next controls width28 height30; month/year header uses v-calendar styling | Host row with ghost chevron-left/right buttons | **Medium**. Same function, different dimensions/assets/styling |
| Journal-day marker | v-calendar dot attribute; `.vc-dot` width/height 5px, radius 9999, margin-right3; calendar `color:'orange'` | Text bullet glyph size12 color `#ff7f2a` under/next to day number | **Medium/High**. Orange concept matches, but it is a text glyph rather than the exact 5px dot geometry |
| Today highlight | v-calendar today highlight using v-calendar orange theme | Host `primary` color; explicit palette today `#0455bf` light / `#5b8def` dark | **High**. Original today color family is orange; port uses blue primary colors |
| Container colors | Settings expose `backgroundColorOfContainerLight` default `#ffffff` and `backgroundColorOfContainerDark` default `#000000`; custom CSS assigns `--vc-custom-bg`; border radius forced `4px!important`; dark border `rgba(81,81,81,.21)` | Settings omit both color settings; host popup uses standard theme background/frame | **High** for customization and exact visual parity |
| First day setting | `firstDayOfWeek` number setting, default `1` | Enum string values `'1'..'7'` | **Low/Medium**. Same capability, different settings type/schema semantics |
| Keyboard settings | Dedicated open-calendar hotkey setting default null; previous journal `mod+shift+left`; next journal `mod+shift+right` | Previous/next exist, but open-calendar hotkey setting is absent | **High** for interaction parity |
| Week number settings | Original schema has week-number booleans/options | Not ported | **Medium** |
| Keep-open behavior | `keepOpen` false default exists | Not ported / host popup semantics control dismissal | **Medium** |
| Transition | Original fade transition `opacity .3s ease` | Host popup show/hide behavior | **Low/Medium** |
| Extra command | No extra refresh slash command | Adds slash command `Calendar: refresh` | **Low** deviation; useful but not one-to-one |

**Journals Calendar verdict:** this is not a v-calendar visual port; it is a host-native calendar approximation. The worst gaps are the missing default Today button, wrong toolbar glyph, blue instead of orange today treatment, different geometry, and missing color/hotkey settings.

---

## 3. Tags

Ported source: `tags/main.ts`. Original source: `src/main.tsx`, `src/App.tsx`, component styles using Stitches/Radix colors.

| Element | Original exact spec | Ported current state | Gap severity |
| --- | --- | --- | --- |
| Toolbar item | `registerUIItem('toolbar', key:toolbarButtonKey)`; template `<a data-on-click="show" class="button" style="font-size:20px">#</a>`; literal text hash, font-weight inherited around 500; no icon font | No `registerToolbarItem` at all | **Critical**. The original default entry point is absent |
| Surface type/placement | Floating panel positioned `absolute`; `top:calc(48px + $4)` = 60px; `right:$4` = 12px; width400px; `maxWidth:50%`; height `calc(100% - (48px + $4) * 2)` = viewport height minus 120px; overflow auto | `ui.panel({key:'main', title:'Tags'})`; host sidebar panel, not floating overlay | **Critical**. Surface type and placement are fundamentally different |
| Panel surface | Flex column gap `$3` = 8px; background `$elevation0` (slate1); radius `$2` = 6px; padding `$4` = 12px; shadow `0 20px 25px -5px rgba(0,0,0,.1), 0 10px 10px -5px rgba(0,0,0,.04)` | Host panel chrome and background; portable content tree inside | **High**. Exact elevation/radius/padding/shadow do not carry over |
| Search input | Border `1px solid $interactiveBorder` (slate7); padding `$3` = 8px; radius 6px; font Inter/system stack; size14px | Simple host input with placeholder `Search tags` | **Medium/High**. Function present, exact styling absent |
| Sort toolbar | Root background elevation1/slate2, padding8, radius6. Items height `$5` = 24px, horizontal padding `$2` = 4px, radius4, font size `$3` = 20px. Hover slate12/elevation1Hover. Selected color blue11, background blue5. Uses FontAwesome sort icons | Text buttons `A→Z`, `Z→A`, `Most used`, `Least used`; selected state only host `primary` boolean | **High**. Exact visual language and iconography absent |
| Tag rows | Row padding Y2, left2, right8; radius6; hover elevation0Hover. Rotating arrow SVG 12×12, margin-left2, disabledText color, rotates 0→90 degrees. Tag text 14px flex1. Count badge 12px, padding4, radius4, bg elevation2, color slate9 | Simple button text `#name  count`, capped at 200 rows | **High**. Row hierarchy and micro-interaction are materially simplified |
| Expansion | Expansion animation 200ms ease-out | No expansion | **Critical** interaction gap |
| Usage badges | Page usage badge `P`: blue3 background / blue9 text. Block usage badge `B`: orange3 background / orange9 text. Padding4, radius4, font12 | No badges | **High** |
| Usage detail entries | Entries gap12 padding8 radius6 hover elevation0Hover. Block usage shows containing page and parent path; matching tag highlighted using `<Mark>` yellow3; clicking can scroll to block | Row click only navigates to tag page | **Critical**. Main exploratory value of original plugin is missing |
| Query/count semantics | Combines inline block references matching `#tag` and `#[[tag]]` with page tags; filters pre-block page-tag noise | Counts only `[?b :block/tags ?tag]` | **High**. Counts and usage inventory are not semantically identical |
| Settings | Original persists `sortType` through plugin settings but does not expose a settings schema | Port exposes schema key `sortType` | **Low/intentional**. Extra settings visibility, not harmful but not one-to-one |

**Tags verdict:** this is the least faithful runtime port. It currently resembles a simple host panel list, while the original is a floating, expandable usage inspector with a distinctive text `#` toolbar button.

---

## 4. Bullet Threading

Ported source: `bullet-threading/main.ts`. Original source: `src/main.ts` plus upstream `bullet_threading.css` downloaded at runtime.

| Element | Original exact spec | Ported current state | Gap severity |
| --- | --- | --- | --- |
| Toolbar/popup | None | None | **Match** |
| Delivery model | Fetches latest `pengx17/logseq-dev-theme` release and downloads `bullet_threading.css` from jsDelivr; caches CSS in localStorage; injects stylesheet into host DOM | Calls native `logseq.Editor.setBulletThreading({enabled:true,width,color})`; host draws threading natively | **Architectural/intentional**. No DOM CSS parity by design, but exact rendering must be compared visually |
| Width setting | Enum radio choices exactly `1px`, `2px`, `3px`; default string `"2px"` | Number setting default `2` | **Medium**. Same practical range if host interprets px, but schema UI is different (number input vs radio choices) |
| Custom color settings | `customColor` boolean default false; `color` string setting with `inputAs:'color'`, default empty string. Empty means no override | `customColor` boolean false; `color` string default `#3b82f6`, no `inputAs:'color'` metadata; color passed only when customColor true | **Medium/High**. Settings UI lacks color-picker semantics; default value differs even if inactive |
| Active color | CSS variable `--ls-block-bullet-threading-active-color-overwrite`; fallback `--ls-link-text-color` | Native active fallback `var(--ls-link-text-color, var(--rx-blue-09))` | **Low/Match** semantically |
| Inactive line | Bullet threading inactive color uses app guideline/bullet colors; CSS width fallback 1px unless overwritten | Host inactive uses `var(--lx-gray-04-alpha, var(--ls-guideline-color))`; width rounded/max1 | **Medium**. Exact browser anti-aliasing and width geometry need visual verification |
| Rail/hover treatment | `.block-children-left-border`: width4, left -1, radius2, `transition: background-color .2s`; hover uses active color | Native host drawing does not reproduce DOM pseudo-element rail hover in the same way | **Medium/High** if hover rail is absent |
| Focus behavior | Thread activation is CSS `:focus-within` chain: verticals/elbows activate only inside focused subtree chain | Native implementation computes active focus chain in outliner render state | **Medium**. Intended behavior matches, but exact edge cases may differ because CSS selection semantics are no longer literal |
| Elbow geometry | Absolute pseudo-elements with variable border width and bottom-left radius10px; exact version-dependent positions for app >0.9.6 | Host simulates rounded corner with clipped ring radius10; horizontal elbow transparent when inactive | **Medium**. Close concept, not pixel-proven |
| Bullet treatment | Active bullet background plus `box-shadow:0 0 0 1px` active color; inactive normal bullet color; `.bullet-container` 14×14 with transform `translate(1px,-1px)`; `.block-control-wrap` height26 | Native outliner bullet geometry controlled by host | **Medium/High**. Exact bullet alignment/ring may differ |
| Mode support | `doc-mode` disables threading; mobile media max-width640 adjusts positions; ordered-list/version-specific patches in original CSS | Native host support for all modes/cases is not one-to-one CSS | **High** for edge cases unless host explicitly implements them |

**Bullet Threading verdict:** conceptually this is a good host-native port, but it is not CSS-pixel parity. The most important gaps are settings UI shape, hover rail/focus edge cases, doc-mode/mobile/ordered-list behavior, and exact bullet geometry.

---

## 5. Night Owl theme

Ported source: `night-owl/theme.json`. Original source: `custom.css` from `PaulNoth/logseq-night-owl-theme` (not the effectively empty `onguntoglu` repository). Original package registers two mode-specific theme entries: `Night Owl Theme: Light` and `Night Owl Theme: Dark`, both using `custom.css`.

| Element | Original exact spec | Ported current state | Gap severity |
| --- | --- | --- | --- |
| Registration | Two marketplace picker rows, one light and one dark, same `custom.css` | One adaptive portable theme | **Low/intentional**. Better portable UX, but not marketplace-listing identical |
| Core light palette | Primary bg `#FBFBFB`; secondary `#F0F0F0`; tertiary `#F6F6F6`; primary text `#403f53`; secondary text `#93A1A1`; title `#403f53`; link `#4876d6`; guideline/border `#d9d9d9`; selection `#E0E0E0`; even table rows/properties/code bg `#F6F6F6`; checkbox border `#2AA298` | Semantic token port matches these major values closely | **Match** for core palette |
| Core dark palette | Primary bg `#011627`; tertiary `#1d3b53`; primary text `#d6deeb`; title `#d2dee7`; link ref `#d6deeb`; link `#82AAFF`; guideline `#122d42`; even table `#010b14`; properties bg `#0b2942`; bullet `#d6deeb`; bullet border `#4b6479`; scrollbar fg `#084d8180`, bg `#010b14`; quote border `#5f7e97`, quote bg `#01111d`; code bg `#01111d`, code text `#d6deeb` | Semantic token port matches many of these exact values | **Match** for core palette |
| Header links/buttons | Light `.cp__header a` `#403f53`; hover `#4876d6`. Dark `.cp__header a.button.active/hover` color `var(--ct-primary-color)` / `#011627` (unusual but exact upstream behavior) | Portable theme tokens cannot express this exact selector-specific treatment | **Medium/High** |
| Sidebar typography/colors | Sidebar links font-size13px, font-kerning auto. Dark sidebar text `#89a4bb`, hover `#d2dee7`, hover bg `#010d18`; light sidebar bg `#F0F0F0`, hover `#d3e8f8` | Partially represented through sidebar/selection tokens, but no exact 13px/kerning/selector behavior | **Medium/High** |
| Main typography | `.blocks-container`/`main-content` font-size `1em`, weight400, letter-spacing `.002em`; blocks padding10px | Ported body size1em, weight400, letterSpacing `.002em`, blockPadding10px | **Match** |
| Focused block background | Light `.ls-block:focus-within` `#F0F0F0`; dark `#010d18` | Ported `interaction.blockHighlight` appears light `#F6F6F6`, dark `#0b2942` (property/surface values rather than exact focus colors) | **High**. This is a highly visible editing-state mismatch |
| External links | External links get `:before` Tabler glyph `\ea99` | No token expression for injected glyph | **Medium** |
| Inline code | `padding:2px 6px`, radius3px, 1px solid border | Color tokens only; no exact padding/radius/border token coverage | **Medium** |
| Page title | `h1.title` font-weight500, `text-decoration:none` | Generic title tokens, no rule-specific weight/decorator equivalence | **Medium** |
| Tags/priorities/timestamps/quotes/markers | Many exact hue-specific colors for these elements | Mostly represented in editor tokens and several exact hexes match | **Low/Match** for ported subset |
| Selector-level remainder | Numerous plugin, settings, right-sidebar, all-pages, table, code and scrollbar selectors | Semantic token system cannot address every selector | **Medium** architectural remainder |

**Night Owl verdict:** core palette parity is strong. The largest visible defect is focused-block background mismatch, followed by selector-specific header/sidebar/inline-code/external-link/title details.

---

## 6. Transparent theme

Ported source: `transparent/theme.json` and `transparent/NOTES.md`. Original source: `custom.css` v0.4.2. The port is already unusually explicit about what it could not represent; those notes are accurate and are incorporated here.

| Element | Original exact spec | Ported current state | Gap severity |
| --- | --- | --- | --- |
| Registration/package | v0.4.2, unsupported graph type `file`, separate light and dark modes | Portable adaptive semantic theme | **Low/intentional** |
| Typography | Inter family chain; system fallback only after Inter | System-ui approximation | **Medium** |
| Layout constants | `--lt-content-width:780px`; sidebar width252px; radii4/6/9; blur18; wallpaper blur24; motion420ms; ease `cubic-bezier(.16,1,.3,1)` | Broad token port includes widths/radii/motion/material values | **Low/Match** for representable scalar values |
| Wallpaper | Dark wallpaper includes radial orange/green highlight layers plus `linear-gradient(135deg,#10150f 0%,#20281b 52%,#3a3423 100%)`; light `linear-gradient(135deg,#e8f5ee 0%,#c8e6d4 100%)`; pseudo-element inset `-36px`, blur24, `transform:scale(1.02)` | Scene/canvas/wallpaper/veil token approximation; exact radial layers, angle composition and scale1.02 absent | **High** for the signature visual |
| Header transparency | Border bottom 1px color-mix 72%; background is a sidebar-width-dependent 90deg gradient: dark 46%→32%→transparent across `252-20px` and `252+38px`; light 42%/28%; backdrop blur2px. Header right gap3 padding-right10 | Token approximation; exact width-dependent split gradient absent | **High** |
| Header buttons | min-width32, height32, padding `0 6px`; border1 transparent; radius8; color secondary text; background transparent; opacity.72; transition color/opacity/background/border/transform 180ms; hover border/color/background opacity1; active accent1% and `scale(.94)`; SVG forced `20×20`, stroke-width1.75 | Native system chrome uses 32×32 ghost, padding4, radius6, opacity.7→1, system hover; theme cannot force exact button geometry/stroke/transform | **High**. This is directly relevant to the user’s icon-alignment requirement: original Transparent has its own stricter button spec |
| Sidebar | Material `backdrop-filter:brightness(.96)` plus group-header gradients/inset highlight/sticky treatment | Approximate material/translucency tokens; exact gradient/sticky/inset treatments absent | **Medium/High** |
| Content/title | Page top padding `clamp(1.5rem,4vh,3rem)`; table-aware width `min(900px,calc(100vw - var(--lt-sidebar-width) - 36px))`; title weight650 tracking `-0.025em`; headings tracking `-0.025em` | Width and typography partially ported; conditional/table-aware width absent; exact title weight not fully represented | **Medium/High** |
| Links | Underline offset `.18em`, thickness `.08em` | No exact underline geometry token | **Medium** |
| Selected block | Accent1% background plus inset `3px` accent edge at 72% opacity | Approximate selection background; exact 3px edge absent | **High** visible editing-state detail |
| Bullet hover | Accent fill, halo `0 0 0 4px` at 12%, scale1.08 | No exact halo/scale transform | **Medium** |
| Floating surfaces | Radius9, shadow `0 18px 54px`, backdrop blur18 saturate130%; overlay blur4 | Broadly represented with materials/shadow tokens, not exact per-surface geometry | **Medium** |
| Responsive behavior | At max-width900: content width min(100%,760), blur19, sidebar shadow. At max-width600: radius-md13, motion180ms, solid panel header | No conditional media-query equivalent | **High** on narrow windows |
| Accessibility | Reduced-motion and high-contrast media overrides | Not represented | **Medium/High** |
| Other documented omissions | Port notes enumerate exact omitted details: cubic-bezier/keyframe geometry; browser scrollbar pseudo-elements; variant-specific button treatments and primary colored shadow; DOM-specific transparency resets; property key weight620; sidebar item font weight400 | Confirmed by `transparent/NOTES.md` | **Medium** cumulative |

**Transparent verdict:** this is a sophisticated semantic approximation, but not one-to-one. The signature wallpaper, sidebar-aware transparent header, custom header-button treatment, selected-block edge, responsive behavior and accessibility overrides are the biggest gaps.

---

## 7. iA Writer theme

Ported source: `iawriter/theme.json` and `iawriter/NOTES.md`. Original is CSS-only and intentionally has no runtime JS entry. One no-mode theme entry `iA Writer` imports `fonts.css`, `ia-writer-light.css`, `ia-writer-dark.css`, and `shared.css`.

| Element | Original exact spec | Ported current state | Gap severity |
| --- | --- | --- | --- |
| Registration/loading | One no-mode universal theme; no JS sandbox handshake; palette follows Logseq `data-theme` flip | Portable adaptive theme | **Low/intentional** |
| Font family/assets | `'iA Writer Duo', 'iA Writer Quattro', ui-monospace, monospace`; bundled WOFF2 faces; `font-display:swap` metadata | 12 upstream WOFF2 files bundled; body uses asset `ia-writer-duo-regular`, fallback system-monospace | **Medium**. Main font is preserved, but Quattro intermediate fallback and font-display metadata are absent |
| Core typography | Page text18px; title30px; widths920/1280; line factor `--ia-line:1.7`; title line-height1.3; heading weight700 line-height1.3 | Ported body18/lineHeight1.7, title30/1.3, widths920/1280 | **Match** for major typography |
| Light palette | bg `#F7F7F7`; secondary `#FFFFFF`; tertiary `#EFEFEF`; text `#222222`; secondary `#6E6E6E`; border `#E6E6E6`; selection `#C5E4F4`; links/refs `#222222`; tags `#6E6E6E`; block highlight `#A9D7EF`; bullet `#C2C2C2`; bullet border `rgba(34,34,34,.20)`; guide `rgba(34,34,34,.07)`; quote bg `#F7F7F7`, border `#D0D0D0`; inline code bg `#ECECEC`; focus `rgba(40,60,80,.30)`; washes `rgba(40,60,80,.05/.14/.22)`; bullet hover `#9B9B9B` | Many exact light colors represented in semantic tokens | **Match/Low** for core palette |
| Dark palette | bg `#1A1A1A`; secondary `#212121`; tertiary `#141414`; text `#D0D0D0`; secondary `#A0A0A0`; border `#2E2E2E`; selection `#234E58`; links/refs `#D0D0D0`; tags `#A0A0A0`; block highlight `#1A3A42`; bullet `#555555`; bullet border `rgba(230,230,230,.18)`; guide `rgba(230,230,230,.08)`; quote bg `#1A1A1A`, border `#3A3A3A`; inline code bg `#262626`; focus `rgba(180,200,215,.35)`; washes `rgba(180,200,215,.06/.16/.24)`; bullet hover `#888888` | Many exact dark colors represented in semantic tokens | **Match/Low** for core palette |
| Caret/cursor | Caret `#00C5FF`; CodeMirror cursor border-left 2px solid `#00C5FF` | Accent/caret concept represented | **Low/Match**, exact CodeMirror treatment may differ |
| Property rows | Key/value 15px, line-height28; key muted, weight400; quiet block-below property pill transparent radius6, hover wash, focus inset1px | Property key/value15, lineHeight1.8667 and quiet pill represented; exact key weight400 and full focus/hover geometry absent | **Medium** |
| Header | Exact transparent header split/right `.r` paint geometry, no blue accent leaks | Header transparent/no shadow token approximation | **Medium** |
| Editing/preview rhythm | Selector-level parity rules ensure editing and preview line-height alignment; bullet/task optical centering geometry | Approximated, exact selectors absent | **Medium/High** because typography is the theme’s purpose |
| Headings/tags | Per-heading sizes including H1 cap; stock H1/H2 bottom rule removed; `.02em` tag/block-ref tracking | Generic heading tokens; documented omissions remain | **Medium** |
| Command palette/sidebar/shui | Distinct cmdk mouse/keyboard/selected semantics; one wash language; shui/Tailwind aliases and per-component repinning; table-specific link/tag opacity | Token approximation only | **Medium** cumulative |
| Third-party integration | Supports focus-mode `--ls-focus-caret-color` | Not represented | **Low/Medium** |

**iA Writer verdict:** core colors, font size and width are strong; detailed selector-level typography and interaction states remain approximate. Because the original theme’s value is restraint and exact rhythm, the medium gaps are noticeable to users who chose it specifically.

---

## 8. Link Preview

Ported source: `link-preview/main.ts` and `link-preview/NOTES.md`. Original source: `pengx17/logseq-plugin-link-preview` exactly at tag `v2.3.0`.

| Element | Original exact spec | Ported current state | Gap severity |
| --- | --- | --- | --- |
| Toolbar/header | No toolbar/header contribution | No toolbar item | **Match** |
| Hover trigger | Anchor hover debounced 200ms; hide while typing (`opacity:0`, `pointer-events:none`, transition opacity `.2s`) | Uses host `onLinkHover`; notes explain host input event is the debounced 200ms hover-intent edge because QuickJS has no timers. No exact hide-while-typing opacity behavior | **Medium/High**. Trigger latency is close, typing suppression is not |
| Card sizing algorithm | Width720 if image + description, otherwise400. Height140 for text/html or audio; 300 for image/video; otherwise100. If no description and image exists subtract60 | Implements same `getCardSize` algorithm exactly | **Match** |
| Hover position | Horizontally centered on anchor `(left+right-width)/2`, clamped to viewport. Above anchor by8px if enough room, otherwise below by8px. Main UI fixed z20 with exact card width/height and `filter:drop-shadow(0 0 12px rgba(0,0,0,.2))` | Host popup anchoring/placement and host shadow/frameless behavior | **High**. Exact above/below 8px anchor-centered positioning and drop shadow are not guaranteed |
| Card frame | Radius6, border1 `var(--ls-border-color)`; hover border `rgba(97,106,229,.5)`; font Inter var/system stack; max-width100%; in inline slot max-width640 under1200px and480 under760px | Border hardcoded `#8b949e66`; no exact hover border; no exact font stack/responsive max widths | **High** |
| Text layout | Text container padding `12px 16px`, flex2. Title font16, weight500, line-height26, nowrap ellipsis. Description font12, line-height20, margin-top6, overflow auto | Approximates title16/500/26 and description12/20; hardcoded ellipsization rather than CSS layout | **Medium** |
| URL/favicon row | Row height/line-height17, font12, margin-top6; favicon16×16, margin-right8 | Favicon16×16; approximate row layout | **Low/Medium** |
| Cover media | Cover container flex1; image object-fit cover, height100%, min-width150 | Cover width `max(150,floor(width/3))`; object-fit/flex behavior approximate | **Medium** |
| Loading card | Original loading behavior integrated into exact card shell | Hardcoded 400×80, padding12, border `#8b949e66` | **Medium** |
| Audio/video | Direct image/video/audio render paths include embedded media behavior | Audio/video render as metadata cards/click-through; no embedded playback | **High** |
| Slash commands | `[Link Preview] Convert current link to a Link Card 🪧`; `[Link Preview] Insert a static Link Card (will be very long)` | Semantically similar conversion/insertion support, but exact command labels and implementation differ | **Medium** |
| Static inline card | Original macro/hiccup executable raw HTML inline handlers and exact card CSS | Persistent portable hiccup approximation | **High** |
| Prompt surface | Full-screen backdrop 100vw/100vh `rgba(0,0,0,.1)`, backdrop blur1; input width320, positioned at editing cursor, opacity transition `.2s` | Framed portable popup with input; not cursor-positioned transparent backdrop | **High** |
| Invalid input feedback | Original toast | Portable host has no toast; uses `console.warn` | **Medium** user-visible feedback regression |

**Link Preview verdict:** the sizing algorithm is exact and the architecture is thoughtful, but visual positioning, border/hover colors, media playback, inline executable cards, prompt placement and typing suppression remain significant parity gaps.

---

## 9. Cross-plugin prioritized fix list

This list is ordered by user-visible severity and by how directly it addresses the stated requirement. It is a fix priority list only; no implementation was performed.

### P0 — restore missing primary entry points and core interactions

1. **Tags: add the original toolbar contribution.** Exact target: literal `#` text glyph at 20px inside the system button, opening the tags surface. Without this, the plugin is effectively not the same product. Also implement the floating 400px-wide, top60/right12 panel or explicitly document host-panel substitution.
2. **Journals Calendar: register the default Today button.** Exact target: second toolbar item, title `Today's journal`, Tabler `edit-circle`; controlled by `showTodayBtn` default true.
3. **Journals Calendar: use `calendar-event` rather than generic `calendar`.** If native icon data lacks it, add/port the exact Tabler asset.
4. **Mark Map: restore original command inventory.** Add `Open Full Markmap`, exact original keybindings/chords if the host supports them, block context menu entry, Settings and Help menu entries.
5. **Tags: implement expandable usage rows.** Include page/block badges, usage context, matched-tag highlighting and scroll-to-block behavior; without these, counts and rows are not semantically equivalent.
6. **Mark Map: replace or materially upgrade the custom renderer.** The simplified renderer is the largest single visual mismatch across all runtime plugins.

### P1 — correct high-visibility chrome and surfaces

7. **Represent original-specific toolbar customizations in the portable API.** Needed cases: Markmap `transform:scale(-1,1)`; Tags text `#` rather than vector icon; multiple items per plugin. Keep host-native 32×32 ghost alignment, but allow original asset/mirror/text content.
8. **Decide and document the chrome target.** Native .7 opacity/32×32 is correct for the new shell; original web .9 opacity/auto width is not. If the user demands legacy pixel parity, host chrome must add a legacy-compatible mode; otherwise treat native alignment as authoritative and only fix plugin-specific customizations.
9. **Calendar: reproduce v-calendar visual metrics.** Minimum exact targets: pane min-width250, weeks min-width232/padding6, day cells min-height32, day content 28×28, dot5px, radius9999, header height30/padding10; orange today/highlight family.
10. **Calendar: restore color and hotkey settings.** Light/dark container color settings `#ffffff`/`#000000`, open-calendar hotkey, week-number and keep-open behavior.
11. **Link Preview: reproduce anchor-centered positioning.** Exact target above/below 8px, horizontally centered/clamped, fixed z20 equivalent, `drop-shadow(0 0 12px rgba(0,0,0,.2))`; add typing suppression.
12. **Night Owl: fix focused-block colors.** Light should be `#F0F0F0`; dark should be `#010d18` rather than the current surface-like values.
13. **Transparent: prioritize signature visuals.** Dark radial wallpaper layers, sidebar-aware header gradient, selected-block inset 3px edge, exact header-button treatment.

### P2 — close settings and secondary interaction gaps

14. **Mark Map settings parity.** Port the full schema: blur, node anchor/icon, autofit, LaTeX replacement, collapse sync, color freeze level, shortcut disable, image rendering and image size limits.
15. **Bullet Threading settings parity.** Use radio enum `1px/2px/3px`, default `"2px"` semantics, and color-input metadata. Then audit native rendering against doc-mode/mobile/ordered-list/hover cases.
16. **Mark Map pen mode.** Either port the full pen toolbar inventory and shortcut system or explicitly scope it out; current subset is visibly incomplete.
17. **Link Preview media parity.** Embed video/audio playback where original does; improve static inline cards and cursor-positioned prompt.
18. **Theme selector-level remainder.** For Night Owl/Transparent/iA Writer, extend theme tokens or host theme hooks for focused blocks, inline code padding/border, external-link glyph, exact sidebar typography, responsive/high-contrast/reduced-motion behavior.

### P3 — low-risk exactness cleanup

19. Match labels exactly where feasible (`Open Markmap`, `Open Full Markmap`, Tags title/casing, Link Preview slash command labels).
20. Add visual regression screenshots for each original/port pair, especially toolbar icon raster size/color, since source inspection cannot fully establish native glyph raster metrics.
21. Preserve intentional host-native substitutions explicitly in each plugin’s `NOTES.md` so future audits distinguish deliberate architectural differences from accidental omissions.

## 10. Worst gaps at a glance

1. **Tags:** no `#` toolbar entry, no floating panel, no expandable usage inspector — critical end-to-end mismatch.
2. **Mark Map:** simplified mind-map renderer and pen mode; missing full command/settings/help surface; unflipped toolbar icon.
3. **Journals Calendar:** missing default Today button, wrong calendar icon, non-v-calendar geometry/colors, missing color/hotkey settings.
4. **Link Preview:** sizing algorithm matches, but positioning, border/hover styling, media playback, prompt placement and typing suppression do not.
5. **Transparent:** token port is broad but cannot reproduce signature wallpaper/header/button/responsive details.
6. **Night Owl:** palette is close; focused-block color mismatch is highly visible.
7. **iA Writer:** palette/typography base is close; detailed selector-level rhythm and states remain approximate.
8. **Bullet Threading:** no chrome mismatch, but native renderer must be validated against exact CSS edge geometry and mode-specific behavior.
