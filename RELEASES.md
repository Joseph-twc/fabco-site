# Releases

Newest first. Since v1.2.0 Cloudflare Pages serves the latest commit of each branch (see README);
v1.0.0 and v1.1.0 were served by jsDelivr from the commit hash listed.

- **v1.28.0** (2026-12-18): Services (Global CSS section 26). The Service template's
  "What's included" RichText (.svc-included) draws its CMS bullet list as numbered rows with
  hairlines instead of bullets. Services lists (.svc-list) hide the row that links to the current
  page (.w--current), so "The rest of the package" skips the service you're on.

- **v1.27.4** (2026-12-18): Joseph's final hero values. GLOW_HERO = size 0.89, oval 0.53,
  visible 0.6, x 89, y 87, scale 2.65, speed 3 (rest = GLOW defaults). MARK unchanged (1.2 / 0.6).

- **v1.27.3** (2026-12-18): Joseph's corrected hero values (replace v1.27.2's). MARK.glowReflect 1.2,
  glowDrift 0.6 (back to v1.27.1). GLOW_HERO = size 1.05, oval 0.45, visible 0.34, x 92, y 88; every
  other glow setting uses the GLOW header defaults.

- **v1.27.2** (2026-12-18): Joseph's tuned hero values. MARK.glowReflect 2.1, glowDrift 2.
  GLOW_HERO preview preset = size 1, oval 0.55, x 92, y 91, light 0.47, mix 0.62, scale 2.45,
  warp 1.4, grain 1.08 (the same attrs go on section[data-hero] in the Designer).

- **v1.27.1** (2026-12-18): Hero mark reflection tuning. An extra shader "bounce" on faces
  toward the glow was tried and removed (it painted the end faces flat brown: the steel is near
  black, so any added light reads strongly). The heat light alone carries it: MARK.glowReflect 1.2
  (heat light up to 2x), glowDrift 0.6. ?glow=hero,tune adds two mark sliders (follow, slide) and a
  console handle window.__fabcoHeroDebug (staging only; remove with the switches before launch).
  Fix: glowReflect 0 no longer freezes the lights at their last values.

- **v1.27.0** (2026-12-18): Home hero glow preview + mark reflection (Joseph's wish list).
  GLOW.y: 0-100 centres the oval that % down the element (default -1 = hang from the top edge);
  the canvas may run past the element's bottom, like the CSS hero blob did. A hero with data-glow
  hides its [data-blob="hero"]. Preview: ?glow=hero (GLOW_HERO preset x 76, y 88, size 0.84,
  oval 0.55) or ?glow=hero,tune. Glow probes: el.__fabcoGlow.probe(points) reads the glow's opacity
  back at a few points (<= 11 times a second). Hero mark: followGlow() drives the heat light (and a
  little of the gold core) from the glow under the mark and slides it toward the hotter side
  (MARK.glowReflect 1.8, glowDrift 0.6, glowNeutral 0.45); no glow = unchanged.

- **v1.26.1** (2026-12-18): Header glow pixel budget (GLOW.maxPixels 1.2 Mpx). Joseph's larger
  oval made the canvas 2229x1179 CSS px (2.6 Mpx) on a 2880-wide window; past the budget it now
  renders at a lower scale (the shape is soft; grain keeps its CSS size). 1440 screens are unchanged.

- **v1.26.0** (2026-12-18): Header glow defaults set to Joseph's tuned values from the ?glow=tune
  panel: size 0.84, oval 1.02, visible 0.36, x 73, strength 1, light 0.38, mix 0.53, scale 2.35,
  warp 0.95, speed 2.2, grain 1.04. A header now needs only data-glow (no extra attributes).

- **v1.25.0** (2026-12-18): Header glow tuned to Joseph's notes. Brand orange only (no burnt or
  gold; the flow shows as thicker and thinner orange), lifted toward white (GLOW.light 0.2,
  strength 0.85). Now an oval: width 0.67 of the header (was 0.55), height 0.65 of its width,
  0.42 of the height showing (reaches a touch further down). The blob comparison variant
  (data-glow="blob") is removed. New staging-only tuning panel: ?glow=tune adds sliders (width,
  height, how much shows, position, opacity, lighter, fill, swirl size/bend, speed, grain) and a
  "Copy values" button that copies the data-glow-* attributes that differ from GLOW. Remove the
  ?glow switch and panel before launch.

- **v1.24.0** (2026-12-18): Header glow now uses the footer gradient's look (Joseph: v1.23.0 read
  as a normal page blob). Same domain-warped flow, burnt/orange/gold tones derived from the accent
  (GRADIENT.warmth) and shader grain as the footer, shaped into a round-ish blob on the paper with
  transparent edges. New GLOW settings scale 1.6, warp 0.75, mix 0.5, burnt 0.35, gold 0.7, grain
  0.72, grainSize 1.2, speed 1.5, size 0.55 (wobble removed). CSS-pixel resolution (~0.35 Mpx at
  1440). The v1.23.0 look stays as data-glow="blob" / ?glow=blob for comparison. Measured headless
  1440x900: 30 draws/s in view, 0 off-screen, ~4 ms script/s, 0 layouts.

- **v1.23.0** (2026-12-18): Header glow prototype (WebGL). data-glow on a page header section
  adds a small canvas at its top: a round-ish accent blob centred above the section so only its
  bottom 30% hangs into the header, slowly swirling (gold through the core) and breathing at the
  edge. Same layer (z -2) and grain mask as the data-blob glows. Half-resolution canvas sized to
  the blob only (~70k px at 1440). Starts after window load + intro delay + 0.5 s, fades in 1.6 s;
  stops off-screen / hidden tab; one still frame under reduced motion, data saver, <=2 GB memory or
  slow first frames; context released on Barba leave. Defaults in GLOW, per-element
  data-glow-x/-size/-visible/-strength/-gold/-wobble/-speed. Preview switch: ?glow on any URL
  (remembered for the visit, ?glow=off clears) puts it on the first section (never Home).
  Measured headless 1440x900: 30 draws/s in view, 0 off-screen, ~7 ms script/s, 0 layouts.

- **v1.22.1** (2026-12-18): Card arrow swap on stretched-link rows. Since v1.17.0 the
  Capabilities listing rows and template service rows are div[data-hover-line] with the link on
  the title, so the arrow (which only listened to [data-card-hover] or a wrapping link) stopped
  swapping. Section 13 and initCardArrows now treat [data-hover-line] and [data-card-link-root]
  as hover roots too (hover and keyboard focus).

- **v1.22.0** (2026-12-17): Stagger reveal fix. data-reveal="stagger" used the first
  Collection List found anywhere inside, so on the Market template header the Key services
  names (a list inside one fact card) animated instead of the 4 cards. A list now counts only
  when it is the element itself or its direct child; otherwise the children stagger.

- **v1.21.2** (2026-12-17): The two-line clamp now also targets the vertical Card -- Project
  supporting text directly (.card-project .card-info_wrapper > .text-body-s.text-color-secondary,
  skipping Horizontal-variant instances), because the Webflow class didn't publish.

- **v1.21.1** (2026-12-17): .is-clamp-2 also reserves two lines (min-height 2lh), so vertical
  project cards are all the same height without being stretched to the row.

- **v1.21.0** (2026-12-17): Two-line clamp for the project card supporting text (vertical
  Card -- Project). .is-clamp-2 in Global CSS section 22 (after stretched links); the
  Horizontal variant sets display: block, which turns the clamp off.

- **v1.20.0** (2026-12-17): FAQ accordion for the Market template (Global CSS section 25).
  Native details/summary rows tagged data-faq: the browser marker is hidden, focus gets the
  accent outline, and the .mkt-faq_icon plus folds into a minus when a row opens. CSS only.

- **v1.19.0** (2026-12-17): Hide when empty (Global CSS section 24). Webflow conditional
  visibility is AND-only, so a section that should show when any of its parts has content
  (Project template: overview, "On this job", photo, gallery) can't be hidden there. Tag the
  wrapper data-hide-empty and its parts data-hide-member; it hides when every part is
  conditionally hidden, bound to an empty field, or an empty Collection List. Empty member
  lists also lose their "No items found." box. data-hide-with-next hides a separator when the
  next element is empty. CSS only (:has).

- **v1.18.2** (2026-12-17): Services fact card fix: the second service name wrapped onto
  its own line under the dot (the name is a block). Each item is now a row, dot then name.

- **v1.18.1** (2026-12-17): Project template styles (Global CSS, end of section 23). The
  [data-proj-gallery] Collection List lays out as two columns with every third photo full
  width at 16:9 (others 4:3, one column on phones). The Services fact card lists names inline
  with a dot between them (.proj-fact_list). CSS only.

- **v1.18.0** (2026-12-17): Projects listing filter. Market and service chips filter the
  CMS cards, with a "Load more" button (6 at a time, PROJECT_FILTER.pageSize or
  data-filter-page-size). Values match by text, so new Markets/Services need no code. The
  choice is kept in the URL (?market=multi-family&service=erection). Runs under reduced
  motion (no fade there). Global CSS section 23: chip states (pressed = solid ink), chip
  Collection Lists flow inline (display: contents), hidden wins on load more/empty.

- **v1.17.1** (2026-12-17): reveals near the fold (Joseph: About header cards at 1440/1920
  waited for a scroll, then fired late). A reveal whose top shows at all on load now joins
  the load sequence (was: top within 88% of the screen). Scroll reveals start at top 92%
  (REVEAL.start, was 88%). ScrollTrigger now re-measures when the page height changes after
  load (late Adobe Fonts, images), which left triggers set too low.

- **v1.17.0** (2026-12-17): stretched card links (Joseph: a link block around a whole card
  gives search engines and screen readers every word in the card as the link text).
  The link now sits on the title only, marked data-card-link; Global CSS section 22 stretches
  its ::after over the card ([data-card-hover], [data-hover-line] or [data-card-link-root]),
  removes link colour/underline and draws the keyboard ring on the card. Used by Card --
  Project, Capabilities rows, the capability template's service rows and More cards.

- **v1.16.0** (2026-12-16): header photos and buttons join the page-load sequence (Joseph).
  New data-reveal="image" on a photo's wrapper (or the img): it uncovers from the bottom up
  (clip-path) while the photo settles from 1.15 zoom, expo.out 1.4 s (REVEAL.imageDuration,
  imageEase, imageScale). Plays with the first screen at its data-reveal-delay, or on scroll.
  Buttons use the existing data-reveal="stagger" on the button row.

- **v1.15.1** (2026-12-16): fix v1.15.0 plus marks not showing. Webflow's .w-embed clearfix
  sets display: table on ::before/::after, which shrank the bars to 0 length. Bars now
  display: block with width/height 100%.

- **v1.15.0** (2026-12-16): corner plus marks line up with their borders (Joseph: the nav
  corners looked rounded). The marks were centred half a line off the border, with bars
  1/11 of the icon (0.83px at 1024px). Global CSS section 21 now draws every .corner-icon,
  .corner-icon-light and .corner-icon-cta with 1px bars (--corner-line) and nudges it half a
  line: out onto the parent border for .corner-icon(-light), in onto the .grid-line for
  .corner-icon-cta. The SVG inside each icon is hidden; Webflow still sets size, position, color.

- **v1.14.0** (2026-12-16): every [data-underline-link] line matches the hover line (Joseph).
  Accent instead of currentColor, --hover-line-height (2px) instead of Osmo's 0.1em, and the
  --hover-line-dur / --hover-line-ease motion (0.4 s) instead of 0.735 s. Global CSS section 6.

- **v1.13.0** (2026-12-16): page transition gets the Full CTA's grid (Joseph). The script
  builds .grid-frame + four .grid-line + four .corner-icon-cta plus marks inside
  [data-transition-label], around the logo, with the CTA's Webflow classes. Lines grow out
  from the logo to the panel edges (expo.out 1.1 s, 0.4 s in, as the panel settles), plus marks turn in at 0.65 s.
  Timing in TRANSITION_GRID; spacing and line strength in Global CSS section 20
  (--transition-grid-pad 3em, --transition-grid-line 0.25). Lines and marks use the label's
  color, so they follow the logo color set in the Designer. The panel now clips (overflow).

- **v1.12.0** (2026-12-16): photos inside Display headings animate with the text (Joseph).
  An absolutely positioned img beside a data-reveal="lines" heading in the same wrapper
  (.lines-heading_wrapper > h2 + img.lines-image) rises inside its own box with the line it
  sits on, same ease and duration as the text, REVEAL.imageLag (0.1 s) after that line
  starts. Automatic, no new attributes; data-reveal-image opts any element in, ="none"
  opts one out. Global CSS hides those photos until the heading is ready, like the text.

- **v1.11.1** (2026-12-16): whole mark intro about 20% quicker (Joseph): drawTime 2.0 -> 1.6 s,
  fillTime 1.1 -> 0.9 s, sweepTime 1.3 -> 1.05 s. The sweep now ends ~2.9 s after the draw starts (was ~3.6 s).

- **v1.11.0** (2026-12-16): hero mark intro ends with a light sweep instead of the orange
  heat flash (Joseph: "like street lights on your car window"). One soft white band, plus a
  fainter trailing echo, crosses the whole mark once as the steel fill lands. Settings in
  INTRO (sweepAt, sweepTime, sweepWidth, sweepStrength, sweepAngle, sweepEcho). The heat
  light under the mark now stays at rest. Draw-in a touch quicker: MARK.drawTime 2.2 → 2.0 s.

- **v1.10.0** (2026-12-16): hero mark wireframe draws all at once (Joseph). Every edge grows
  from its start point to its end at the same time, instead of edges appearing one after
  another (the last edges crawled in on the ease's tail). Slower: MARK.drawTime 1.6 → 2.2 s.
  The steel fill now starts at MARK.fillAt (0.8) of the draw, about where it started before.

- **v1.9.0** (2026-12-16): removed the old Capabilities slider (Joseph approved the index on
  staging). Deleted initSliders, SLIDER and the Draggable/InertiaPlugin registration from the
  script, and Global CSS section 16. Draggable and InertiaPlugin are no longer loaded in the
  footer snippet.

- **v1.8.0** (2026-12-15): one row hover language (Joseph). New data-hover-line (Global CSS
  section 14): accent line grows along a row's bottom edge, like the Markets tabs and the
  Capabilities index. Home Services rows use it. Removed the Osmo directional tile hover
  (initDirectionalHover and its CSS); the tile divs and data-directional-hover* attributes
  were removed in the Designer.

- **v1.7.1** (2026-12-15): Capabilities index tweaks (Joseph). The card frame no longer
  moves on a swap: its contents rise in, all at once, like the hero load (expo.out 1.2 s;
  text in masked lines, icon and number inside their own box). Mark pieces with
  data-cap-index-anim="lines" | "block"; timing in CAP_INDEX. Rows keep their Designer
  colour (no dimming). First row gets a top border.

- **v1.7.0** (2026-12-15): Home Capabilities index replaces the slider (Joseph). New
  initCapIndex + Global CSS section 19. One CMS list: each item holds its index row
  ([data-cap-index-tab]) and its card ([data-cap-index-panel]). 768px and up: rows on the
  left, one card frame on the right; mouse hover or click swaps the card. Phone: accordion.
  Keyboard ↑ ↓ Home End, aria-expanded/aria-controls. Reduced motion: instant swaps. The
  hidden slider code (initSliders, CSS 16, Draggable + Inertia in the footer) stays until
  Joseph approves the index on staging.

- **v1.6.1** (2026-12-15): headings (h1–h6) that reveal on scroll use REVEAL.headingStagger
  0.12 s between lines; first-screen text (the hero) and paragraphs keep 0.08 s (Joseph).

- **v1.6.0** (2026-12-15): data-reveal="chars" (alias "letters") for one-line headings:
  characters rise inside line masks, expo.out 1.2 s like lines, 0.025 s apart but all
  started within 0.5 s (REVEAL.charsStagger / charsSpread). data-reveal-stagger overrides.

- **v1.5.1** (2026-12-15): the hero's line timing is now the site default for every
  data-reveal="lines": REVEAL.linesEase expo.out (was power2.out), linesDuration 1.2 (was 1).
  Per-element data-reveal-ease / -duration overrides removed in the Designer so all match.

- **v1.5.0** (2026-12-15): page-load intro. Blob bloom + nav drop (Global CSS section 18,
  CSS only, from first paint; the blob waits 1.25 s on a page change). Home steel mark: heat
  flash as the steel fill lands, then it cools (INTRO in the script). Fix: the mark's
  wireframe draw-in never showed, because the invisible steel still wrote depth. Designer:
  hero H1 + paragraph use data-reveal="lines" with data-reveal-ease="expo.out", the
  featured card list data-reveal="stagger". Reduced motion: no intro, still mark.

- **v1.4.0** (2026-12-15): Home "How we work" schedule chart (Figma 352:5068). New
  initSchedule + Global CSS section 17. Scroll-scrubbed playhead sweeps Kickoff to Closeout;
  each bar grows within its own span (read from its left/width % in the Designer) with a
  grained accent heat spot at the tip. Linked phase rows: hover heats the bar, other phases
  fade to steel. Reduced motion: bars complete, no playhead. Tune SCHEDULE (JS) and
  --schedule-heat-* (CSS).

- **v1.3.0** (2026-12-15): hero mark colours moved to the Global CSS (:root, next to
  --hero-mark-size): --hero-mark-steel, -shine, -lines, -lines-opacity, -heat (defaults to
  the accent), -core. Same values as before, so no visual change.

- **v1.2.0** (2026-12-11): hosting moved from jsDelivr to Cloudflare Pages (staging branch
  for *.webflow.io, main for the custom domain; Webflow tags paste once). dist/ is now built
  by Cloudflare and no longer committed. Hero mark desktop width --hero-mark-size 0.25 (was
  0.34; Joseph). Includes the v1.1.0 cleanup.

- **v1.1.0** (2026-12-11), commit `8eb0d7259d44aca0721f81b62f2c6dc01a0192e3` (never pasted on its own; shipped inside v1.2.0):
  cleanup. Removed CSS for .twostep-nav__bar__bg and --animation-default-half /
  --duration-default-half (not used by the site or the Webflow stylesheet). Moved the version
  history out of the source headers into this file. Site behaviour unchanged.

- **v1.0.0** (2026-12-11), commit `7a5d773222068d32ae0d7da926d551374e772e32`: first hosted
  release. Same code as the inline Global CSS v0.20.0 + footer v0.21.0.

## Pre-hosting history (inline in Webflow)

### Global CSS

```
v0.20.0 — Section 15: new Markets mark (Joseph): steel resting logo; the active arm fills
         in with white + accent heat under the grain mask (same as the blobs), fade only,
         no scaling. Old #ff6d04 heat vars removed from section 2. Footer v0.21.0.
v0.19.2 — Grain halfway between v0.19.0 and v0.19.1 (Joseph): mask mean 0.69 (footer
         v0.20.2), blobs 48/11%, cards 92/27%.
v0.19.1 — Coarser-contrast blob grain (footer v0.20.1: sparser mask, mean 0.56 was 0.85),
         so the strengths rise to keep the same overall glow: blobs 59/14%, cards 100/33%.
v0.19.0 — One blob look: card heat (section 12) uses the blob colour and falloff, and
         every blob gets the same grain (a script-made mask, --fabco-blob-grain; the
         photo overlay grain is gone). Blobs 39/9% to offset the grain. Bubble button
         content -3.25em (Joseph). Removed unused --fabco-blob-corner. Footer v0.20.0.
v0.18.2 — Section 12: card heat reads --_color---accent (was #ff6d04) and is bigger
         (140% × 160%, was 100% × 120%) and stronger for the lighter orange. Footer v0.19.1.
v0.18.1 — Section 8: blobs read --_color---accent (was hardcoded #ff6d04 + peach), and
         are a bit stronger for the lighter orange (tune --blob-core / --blob-mid).
v0.18.0 — Joseph's cleanup list. Section 12: the heat is orange only (white and yellow
         stops removed); card photos rest at scale 1.1 and settle to 1.0 on hover/focus;
         a photo wrapper with data-card-hover-media can no longer be squashed by a
         column flex card (min-height: min-content). Section 9: the 3D mark and its grain
         sit at z-index 1 (was −1), above Joseph's PNG blob images (z 0 / −1) and under
         the hero copy (.hero_sticky, z 2). No footer change (footer stays v0.17.2).
v0.17.2 — Section 16: slider cards are never dimmed (Joseph). Footer code v0.17.2.
v0.17.1 — Nav: the open panel's back layer ([data-nav-status="active"] .twostep-nav__back)
         sits at inset 0em, not Osmo's -0.25em (Joseph). Mobile (767px and below) keeps
         -1.25em. No footer change.
v0.17.0 — New section 16: Capabilities slider (Joseph's Osmo CSS, moved here from the
         Designer): dimmed / active cards and caption now read data-state="active" (was
         the .active class) and wait for the script; hover only on real hover devices;
         focus ring on the arrows; reduced-motion fallback. Footer code v0.17.0.
v0.16.1 — Section 15 renamed for Markets: every data-cap-tabs… attribute is now
         data-logo-tabs…, variables --logo-tabs-*. Same behaviour. Footer code v0.16.1.
v0.16.0 — New section 15: logo tabs on Home (tab underline, panel drop/rise,
         the mark's halftone ↔ solid arms). Footer code v0.16.0.
v0.15.0 — New section 14: Osmo directional list hover (Joseph's CSS, moved here from the
         Designer) plus a reduced-motion fallback. Footer code v0.15.0.
v0.14.0 — New section 13: card arrow swap. On card hover/focus the arrow in
         .card-arrow_wrapper leaves to the NE and a script-made copy follows in from
         the SW. Footer code v0.14.0.
v0.13.0 — New section 11: scroll reveals (data-reveal="lines" | "stagger") stay hidden
         until the script sets them up, with a 3 s failsafe; never hidden in the
         Designer or under reduced motion. New section 12: card hover from Figma
         258:2916 (data-card-hover + data-card-hover-media): photo desaturates, heat
         with grain rises from the corner the cursor came in from. Footer code v0.13.0.
v0.12.0 — Nav: the open panel loses its rounded corners (the radius came from the
         Webflow class .twostep-nav__back-bg, border-radius 0.5em). New section 10:
         Joseph's bubble-arrow button hover, with a reduced-motion fallback.
         Footer code v0.10.0 or later.
v0.11.0 — Blobs are elements now, so they can bleed across sections: any div with
         data-blob paints behind every section's content inside the page container
         (which clips them sideways). The hero lost its own background, isolation and
         overflow clip (that clip is what stopped the blob at the hero's edge). The
         hero mark's size and position are CSS variables (--hero-mark-*), and the
         desktop size came down from 40% to 34%. Needs footer code v0.10.0.
v0.10.0 — Home hero is the light steel-mark hero (handoff 2026-12-02): corner blob
         variable, hero background, grain layers and 3D canvas placement. Retired: the
         heat mound, the SVG feTurbulence grain and the wordmark-drawing styles.
         Needs footer code v0.9.0.
v0.9.0 — Home hero is static (Joseph is redesigning it in Webflow): removed the sticky
         screen, the scroll-rise spacer, the paper fill, the draw-in pre-hide and failsafe,
         and the hero's min-height override, so the Designer sets the height. Kept: the
         mound/grain placement and the drawing's strokes. Needs footer code v0.8.0.
v0.8.0 — scaling, type and containers now live in Webflow, so the Designer shows exactly
         what the live site renders. Removed here: the Osmo scaling block (now the Scale
         variable collection on the Body tag) and every type size / line-height / tracking
         rule (now the heading-* and text-* classes). Kept: margin reset, font smoothing,
         text-wrap balance. Needs the Webflow changes made on 2026-12-02 (Scale collection,
         type classes, container max-width) — they are already in the file.
v0.7.0 — Home hero: heat mound (first piece of the shared heat/blob system), grain,
         wordmark drawing sizing and strokes, sticky scroll rise into the intro.
         Needs footer code v0.7.0+ (the script reveals the hero; without it the hero
         shows after a 3 s failsafe with no animation).
v0.6.0 — no nav flicker on page load: the nav paints dark straight away when the page
         opens on a dark section, and nothing fades until the script is ready.
v0.5.1 — quote icon in the nav fades with the theme (it switched instantly).
v0.5.0 — nav closes with Osmo's easing again (the border fade had replaced the bar's
         max-width transition); logo divider fades with the theme.
v0.4.0 — dark nav bar takes Webflow's Dark mode (.theme-dark on .twostep-nav__bar)
         for borders and corner icons; bar stays transparent.
v0.3.0 — dark nav also covers .twostep-nav__top and .twostep-nav__toggle (the visible
         bar); light nav is left to the Designer styles.
v0.2.0 — nav theme matches the section under it (light by default, dark over
         data-nav-theme="dark" sections). v0.1.0 — first version.
```

### Site script (footer)

```
v0.21.0 — Logo tabs: the new Markets mark (Joseph, 2026-12-11) has its arms on the
  diagonals (top arm upper right, right arm lower right, and so on), so the pointer picks
  an arm by quadrant instead of by side. Global CSS v0.20.0 (steel mark, grain heat).
v0.20.2 — Blob grain halfway back (Joseph): { base 190, spread 97 }, mask mean 0.69.
  Needs Global CSS v0.19.2.
v0.20.1 — Stronger blob grain (Joseph): BLOB_GRAIN is { base 150, spread 130 }, a sparser
  mask (mean 0.56, was 0.85). Needs Global CSS v0.19.1 (strengths raised to match).
v0.20.0 — One grain for every blob: the card hover now makes an alpha noise tile,
  --fabco-blob-grain, that Global CSS v0.19.0 uses as a mask on [data-blob] and the
  card heat (was the photo overlay tile --fabco-card-grain). Needs Global CSS v0.19.0.
v0.19.1 — Hero 3D mark: its orange (floor glow + heat light) is the Webflow accent
  (--_color---accent, #f79520), read when the mark builds. Was a hardcoded #ff6d04.
v0.19.0 — Animated gradient (Joseph, 2026-12-09; prototype: claude/code/fabco-gradient-prototype.html):
  [data-gradient] gets a small WebGL shader behind its content: the brand orange rises
  out of #161616 with grain. Made for the footer ([data-footer-parallax-inner]).
  Defaults are GRADIENT, near the top of the script; data-gradient-* overrides them per
  element. Pauses off-screen, still frame under reduced motion, CSS glow without WebGL.
  No Global CSS change (Global CSS stays v0.18.0).
v0.17.2 — Capabilities slider (Joseph, 2026-12-08): no card is dimmed any more, and a
  card moving left now slides all the way off the screen instead of vanishing in the
  left gutter (GSAP's loop helper wrapped cards at the container edge; it's replaced
  by a smaller loop, createSliderLoop, that wraps a full card past the screen edge).
  The current card is the first one in view on every breakpoint. Clicking a card that
  is (or holds) a link follows the link. Needs Global CSS v0.17.2.
v0.17.0 — Capabilities slider (Home; Osmo "draggable infinite GSAP slider", Joseph
  2026-12-08): same data-slider / data-slider-button / data-slide-count attributes,
  now built per Barba page and removed on leave (Joseph's DOMContentLoaded start-up,
  resize listener and extra GSAP script tags are gone). Active card is
  data-state="active" (was the .active class). Keyboard, screen reader and reduced
  motion support; see initSliders. Footer loads Draggable + InertiaPlugin 3.15.0.
  Needs Global CSS v0.17.0 (section 16).
v0.16.2 — Card arrow swap also works when the arrow inside .card-arrow_wrapper has
  another class (the Recent Work project card uses .card-arrow, an Embed): with no
  .arrow-icon or data-card-arrow-icon, the wrapper's only child is the arrow. No CSS change.
v0.16.1 — The tabs now show Markets (Joseph, 2026-12-04), so everything is renamed from
  cap-tabs to logo-tabs (data-logo-tabs…, initLogoTabs). Same behaviour. Global CSS v0.16.1.
v0.16.0 — Logo tabs (first built as "capability tabs") (Home, Figma 352:4832; motion after fabric.codebydennis.com):
  [data-logo-tabs] pairs tabs, panels and the four arms of the mark by order. Hover
  (mouse/pen) or click/tap a tab or an arm to switch; real ARIA tabs with arrow keys,
  Home and End. Built per Barba page, removed on leave. Needs Global CSS v0.16.0
  (section 15).
v0.15.0 — Directional list hover (Osmo resource, Joseph 2026-12-04; Services list and
  reused elsewhere): same data-directional-hover attributes and behaviour, now built
  per Barba page and removed on leave, mouse/pen only (no stuck tile after a tap),
  with a keyboard focus equivalent. Joseph's DOMContentLoaded start-up is gone.
  Its CSS is Global CSS v0.15.0 section 14 (remove the Osmo CSS from the Designer).
v0.14.0 — Card arrow swap (Joseph, 2026-12-04): on card hover/focus the NE arrow in
  .card-arrow_wrapper flies out to the NE and a copy slides in from the SW behind
  it. The script makes the copy, so the Designer needs no duplicate arrow. Needs
  Global CSS v0.14.0 (section 13).
v0.13.1 — Line reveal: ease out (power2.out), 1 s (Joseph, 2026-12-03). The reveal
  settings moved to the top of the script, and any reveal can override them with
  data-reveal-duration="1" and data-reveal-ease="power2.out" in the Designer.
v0.13.0 — Site-wide micro-animations, all attribute-driven (Joseph, 2026-12-03):
  data-reveal="lines"    headings/text: lines slide up out of a mask on scroll
                         (SplitText, re-splits after font load and on resize)
  data-reveal="stagger"  cards in a row (static or CMS list) fade up one by one
  data-card-hover        card hover from Figma 258:2916: the photo desaturates
                         and heat rises from the bottom corner on the side the
                         cursor came in from (fine pointers; keyboard focus too)
  Content above the fold plays as the page appears (after the transition panel);
  everything else on scroll. Off under reduced motion. Needs Global CSS v0.13.0.
v0.12.0 — Page changes: the nav no longer turns dark while the ink panel passes
  behind it (Joseph, 2026-12-03). It keeps the old page's theme until the panel
  has passed, then takes the new page's. To bring the dark switch back, add
  data-nav-theme="dark" to [data-transition-panel] in the Designer.
v0.11.0 — Global parallax (Joseph's, 2026-12-03), now per Barba page: same
  data-parallax attributes, built for the incoming container in initPage and
  reverted on leave (his DOMContentLoaded start-up is gone; Barba runs it).
  Off under reduced motion. Needs Global CSS v0.12.0.
v0.10.0 — The hero mark reads its size and position from CSS variables
  (--hero-mark-size, --hero-mark-x, --hero-mark-y on the [data-hero-mark] div or
  :root), so they're tuned in the Global CSS, not here. Needs Global CSS v0.11.0.
v0.9.0 — Home hero: the 3D steel mark (Three.js r128, loaded only when the
  page has [data-hero-mark], after the copy has painted). Wireframe draw-in,
  steel fill, cursor turn, idle sway; grain generated in JS. Pauses offscreen
  and in hidden tabs; destroyed (GPU memory freed) when Barba leaves the page.
  Reduced motion: one still frame of the finished steel. No WebGL: the PNG
  named in data-hero-mark-fallback, if set. The hero is light, so
  the script no longer marks it dark for the nav. Needs Global CSS v0.10.0.
v0.8.0 — Home hero is static (Joseph is redesigning it in Webflow): removed
  the sticky screen, the rise, the torch draw-in and the mound's load flare.
  Kept: the hero stays dark for the nav, and the drawing's line weights.
  Needs Global CSS v0.9.0.
v0.7.0 — Home hero: the heat mound ignites, a torch draws the wordmark
  group by group, and on scroll the mound rises and turns white-hot into
  the intro; the nav turns light at that hand-off (the hero switches its own
  data-nav-theme). initPage takes a delay so the hero starts as the
  transition panel clears. Needs Global CSS v0.7.0.
v0.6.0 — Page-load flicker: the nav theme is set as soon as the script runs
  (it used to wait for the fonts), then data-nav-ready turns the fades on two
  frames later. Scroll checks before that point no longer force the nav light.
v0.5.0 — Nav theme reads what is under the nav bar once per frame (position
  check on scroll, resize and ScrollTrigger refresh) instead of ScrollTrigger
  enter/leave toggles, so it can't flip back and forth within a frame or
  during a refresh (the intermittent flicker).
v0.4.0 — Dark nav also switches the Webflow Color variables to Dark mode by
  adding .theme-dark to the nav bar (.twostep-nav__bar), so anything in the
  bar styled with a Color variable (borders, .corner-icon) follows the theme.
v0.3.0 — Nav theme is written to the nav itself ([data-twostep-nav]) when no
  element carries data-theme-nav, which is how the Osmo nav comes. Footer
  parallax reveal (Osmo) per page, cleaned up on every swap. Guard against
  the script being pasted twice.
v0.2.0 — FabCo nav theme: the nav matches the section under it. Light by
  default (all pages are light); dark over data-nav-theme="dark" sections
  (Home hero, site footer) and while the dark transition panel passes behind
  it. During a page change the nav follows the panel, then lands on the theme
  the next page shows at the top (e.g. dark when arriving on Home).
v0.1.0 — Barba + Lenis + GSAP skeleton:
  Osmo page transition boilerplate + Joseph's chosen panel transition,
  Osmo two-step nav (once, outside Barba) with a11y, nav theme switch,
  initPage(container) / killPage() lifecycle, head + SEO sync on every swap,
  focus to the new H1, Webflow re-init, reduced motion throughout.
```
