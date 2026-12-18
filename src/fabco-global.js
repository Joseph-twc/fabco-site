// =====================================================================
// FABCO: SITE SCRIPT  (fabco-site v1.27.1)
// Source of truth: src/fabco-global.js in github.com/Joseph-twc/fabco-site.
// Loaded by Webflow from Cloudflare Pages (fabco.min.js), after the libraries in Footer code.
// To tune the reveals, edit REVEAL just below the "use strict" line.
// Version history: RELEASES.md (pre-hosting history at the bottom).
//
// Markup it expects (all outside the Barba container unless noted):
//   body[data-barba="wrapper"]
//   [data-transition-wrap] > [data-transition-panel], [data-transition-label] > [data-transition-label-text]
//     (the script adds the CTA grid inside [data-transition-label]; see TRANSITION_GRID)
//   [data-twostep-nav] … [data-nav-status] … [data-nav-toggle="toggle"|"close"]  (nav, once built)
//   main[data-barba="container"][data-barba-namespace][data-page-name="Home"][data-page-theme="light"]
//   Reveals: data-reveal="lines" | "chars" | "image" | "stagger" (+ data-reveal-delay, data-reveal-stagger,
//     data-reveal-y; data-reveal-item marks stagger items by hand). See initReveals.
//   Card hover: [data-card-hover] > … [data-card-hover-media] (photo wrapper)
//   Hover line: data-hover-line on a row (CSS only, Global CSS section 14)
//   Card arrow: .card-arrow_wrapper (or [data-card-arrow]) > … .arrow-icon
//     (or [data-card-arrow-icon]), anywhere inside the card
//   Capabilities index: [data-cap-index] > [data-cap-index-list] > [data-cap-index-item] >
//     [data-cap-index-tab] + [data-cap-index-panel]. See initCapIndex.
//   Footer: footer[data-footer-parallax] > [data-footer-parallax-inner] + [data-footer-parallax-dark]
//   Gradient: data-gradient on any element (the footer's [data-footer-parallax-inner]);
//     optional data-gradient-color, -bg, -speed, -scale, -warp, -grain, -grain-size,
//     -grain-fps, -mix, -warmth, -fps. See GRADIENT and initGradients.
//   Header glow: data-glow on a page header section (not the Home hero); optional
//     data-glow-x, -size, -visible, -oval, -strength, -light, -mix, -scale, -warp, -speed, -grain. See GLOW and initGlows.
//   Schedule chart: [data-schedule] > [data-schedule-axis] + rows, each with a track >
//     [data-schedule-bar] (left/width % set in the Designer). See initSchedule.
//   Dark sections the nav passes over: data-nav-theme="dark"  (inside the container,
//   so the site footer component goes inside main as its last child)
//   Home hero (light, no data-nav-theme): section[data-hero] > div[data-hero-mark]
//     (empty; the script adds the grain layers and the 3D canvas). Layout is the Designer's.
//     Optional on that div: data-hero-mark-fallback="<URL of a transparent PNG of the
//     mark>" (shown when WebGL is missing), data-hero-mark-grain="over",
//     data-hero-mark-grain-strength="0.6".
// =====================================================================

(function () {
  "use strict";

  // ===== REVEAL SETTINGS: the defaults for data-reveal. Edit here. =====
  // Durations and gaps are seconds. Eases are GSAP names: "power2.out" is a plain
  // ease out (power1 = gentler, power3/power4 = stronger); "osmo" is the site's
  // curve used by the page transition. A single reveal can override these in the
  // Designer with data-reveal-duration, data-reveal-ease, data-reveal-stagger,
  // data-reveal-delay and (cards only) data-reveal-y.
  const REVEAL = {
    linesDuration: 1.2,      // each line's slide up (v1.5.1: the hero's timing, site-wide)
    linesEase: "expo.out",   // v1.5.1 (Joseph): was power2.out
    linesStagger: 0.08,      // gap between lines (first screen, and all paragraphs)
    headingStagger: 0.12,    // gap between lines of a heading that reveals on scroll (v1.6.1, Joseph)
    blockGap: 0.12,          // gap between paragraphs of one Rich Text block
    imageLag: 0.1,           // v1.12.0: a heading's photo starts this long after its line starts
    charsStagger: 0.025,     // data-reveal="chars": gap between characters
    charsSpread: 0.5,        // ...but all characters start within this many seconds (long headings)
    cardDuration: 0.8,       // each card's fade up
    cardEase: "osmo",
    cardStagger: 0.1,        // gap between cards
    cardY: 1.5,              // how far the cards rise, in em (0 = fade only)
    imageDuration: 1.4,      // v1.16.0 data-reveal="image": the photo uncovering from the bottom
    imageEase: "expo.out",
    imageScale: 1.15,        // ...while the photo settles from this zoom to 1
    start: "top 92%"         // v1.17.1: starts when the element's top is 92% down the screen (was 88%)
  };

  // ===== INTRO SETTINGS (v1.11.0): the Home steel mark's light sweep. Edit here. =====
  // The page-load intro is otherwise the reveals above plus two CSS animations: the blob bloom
  // and the nav drop (Global CSS section 18). The mark draws in as a wireframe, fills
  // with steel, then one band of light runs across it, like a streetlight passing over a
  // car window. (Replaces the v1.5.0 orange heat flash, Joseph 2026-12-16.)
  const INTRO = {
    sweepAt: 0.6,       // the sweep starts at this share of the steel fill
    sweepTime: 1.05,     // seconds for the band to cross the whole mark
    sweepWidth: 0.07,   // band width, share of the mark's radius (a bright core with a soft glow around it)
    sweepStrength: 1.0, // brightness at the band's centre (0 = no sweep)
    sweepAngle: 62,     // degrees from horizontal the band leans (90 = upright)
    sweepEcho: 0.35     // a fainter second band trailing the first (0 = one band)
  };

  // ===== GRADIENT SETTINGS (v0.19.0): the defaults for data-gradient. Edit here. =====
  // Joseph's tuned values from the prototype (2026-12-09). Any element can override
  // one in the Designer: data-gradient-speed="1", data-gradient-grain-size="2", etc.
  const GRADIENT = {
    color: "#f79520",    // brand orange; the burnt shadow and gold highlight derive from it
    bg: "#161616",       // the dark the orange rises out of (match the footer's colour)
    speed: 1.5,          // 0 = still
    scale: 0.5,          // lower = bigger, softer shapes (measured against the element's height)
    warp: 0.75,          // how much the shapes swirl
    grain: 0.72,         // grain strength (also hides colour banding)
    grainSize: 1.2,      // grain size in CSS pixels
    grainFps: 20,        // grain redraws per second; 0 = still grain
    mix: 0.3,            // how much of the element the orange covers
    warmth: 0.86,        // pushes shadows toward red and highlights toward gold
    fps: 30,             // frame cap
    maxPixels: 2000000   // render budget; bigger screens render slightly softer to stay smooth
  };

  // ===== HEADER GLOW SETTINGS (v1.26.0): the defaults for data-glow. Edit here. =====
  // Joseph's values from the ?glow=tune panel (2026-12-18).
  // The footer gradient's flow as a soft orange oval hanging from the top edge of a page
  // header, only its bottom part showing. Any element can override one in the Designer:
  // data-glow-x="30", data-glow-visible="0.5", data-glow-light="0.3", etc.
  // Easiest way to tune: open a staging page with ?glow=tune (sliders + "Copy values").
  const GLOW = {
    color: "",           // empty = the Webflow accent variable (#f79520)
    x: 73,               // centre, % across the header (0 = left edge, 100 = right edge)
    size: 0.84,          // oval width as a share of the header width
    minSize: 340,        // ...but never narrower than this (px), so phones still get a glow
    oval: 1.02,          // oval height as a share of its width (1 = circle)
    visible: 0.36,       // how much of the oval's height shows below the header's top edge
    y: -1,               // -1 = hang from the top edge (headers). 0-100 = centre the oval this
                         // % down the element instead (the Home hero: x 76, y 88); visible is
                         // then ignored and the glow may run past the element's bottom
    strength: 1,         // opacity where the orange is thickest
    light: 0.38,         // lifts the orange toward white (0 = pure brand orange)
    mix: 0.53,           // how much of the oval the colour fills
    scale: 2.35,         // lower = bigger, softer swirls
    warp: 0.95,          // how much the swirls bend
    speed: 2.2,          // flow speed; 0 = still
    grain: 1.04,         // grain strength
    grainSize: 1.2,      // grain size in CSS pixels
    fps: 30,             // frame cap
    maxPixels: 1200000,  // render budget; very wide screens render the soft shape slightly softer
    delay: 0.5,          // seconds after the page intro starts before the glow fades in
    fade: 1.6            // fade-in length, seconds
  };

  // Running twice would start Barba twice and bind every nav click twice.
  if (window.__fabcoSiteScript) {
    console.warn("[FabCo] Site script is included twice. Remove the extra copy from the custom code.");
    return;
  }
  window.__fabcoSiteScript = true;

  // -------------------------------------------------------------------
  // SETUP
  // -------------------------------------------------------------------

  gsap.registerPlugin(CustomEase, ScrollTrigger, SplitText);
  history.scrollRestoration = "manual";

  CustomEase.create("osmo", "0.625, 0.05, 0, 1");
  gsap.defaults({ ease: "osmo", duration: 0.6 });

  const rmMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = rmMQ.matches;
  const onMotionChange = (e) => {
    reducedMotion = e.matches;
    if (reducedMotion) destroyLenis();
    else initLenis();
  };
  if (rmMQ.addEventListener) rmMQ.addEventListener("change", onMotionChange);
  else if (rmMQ.addListener) rmMQ.addListener(onMotionChange);

  let lenis = null;
  let nav = null;
  let currentPage = null;  // cleanup handle for the visible page
  let leavingPage = null;  // cleanup handle for the page that is leaving
  let nextDoc = null;      // parsed HTML of the incoming page

  function safe(label, fn) {
    try {
      return fn();
    } catch (err) {
      console.error("[FabCo] " + label + " failed:", err);
      return null;
    }
  }

  // -------------------------------------------------------------------
  // LENIS: one instance. Off for reduced motion (native scroll).
  // Settings from TWC-26 (Joseph, 2026-12-01).
  // Lenis loads as a module (see footer code) to avoid the SplitText clash,
  // so it can arrive after this script: wait for it if needed.
  // -------------------------------------------------------------------

  let lenisWaiting = false;

  function lenisRaf(time) {
    if (!lenis) return;
    try {
      lenis.raf(time * 1000);
    } catch (err) {
      console.error("[FabCo] smooth scroll failed, switching to native scrolling:", err);
      destroyLenis();
    }
  }

  function initLenis() {
    if (lenis || reducedMotion) return;
    if (typeof window.Lenis === "undefined") {
      if (!lenisWaiting) {
        lenisWaiting = true;
        window.addEventListener("fabco:lenis-ready", () => {
          lenisWaiting = false;
          initLenis();
        }, { once: true });
      }
      return;
    }
    lenis = new window.Lenis({ lerp: 0.165, wheelMultiplier: 1.25 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(lenisRaf);
    gsap.ticker.lagSmoothing(0);
    if (nav && nav.isActive()) lenis.stop();
  }

  function destroyLenis() {
    if (!lenis) return;
    gsap.ticker.remove(lenisRaf);
    try { lenis.destroy(); } catch (e) { /* ignore */ }
    lenis = null;
    document.documentElement.classList.remove("lenis", "lenis-smooth", "lenis-stopped", "lenis-scrolling");
  }

  // -------------------------------------------------------------------
  // NAV (Osmo two-step). Persistent: set up once, never re-run.
  // Adds: aria-expanded/aria-controls, inert on the closed panel, Escape,
  // overlay click closes, focus into the menu and back, Lenis pause while open.
  // -------------------------------------------------------------------

  function initNav() {
    const navEl = document.querySelector("[data-twostep-nav]");
    const statusEl = document.querySelector("[data-nav-status]");
    if (!navEl || !statusEl) return null;

    const toggles = navEl.querySelectorAll('[data-nav-toggle="toggle"]');
    const closers = document.querySelectorAll('[data-nav-toggle="close"], .twostep-nav__bg');
    const panel = navEl.querySelector(".twostep-nav__bottom");
    let lastFocus = null;

    if (panel) {
      if (!panel.id) panel.id = "site-menu";
      toggles.forEach((btn) => btn.setAttribute("aria-controls", panel.id));
    }

    const isActive = () => statusEl.getAttribute("data-nav-status") === "active";

    const setStatus = (open) => {
      statusEl.setAttribute("data-nav-status", open ? "active" : "not-active");
      toggles.forEach((btn) => btn.setAttribute("aria-expanded", String(open)));
      if (panel) panel.inert = !open;
    };

    const open = () => {
      lastFocus = document.activeElement;
      setStatus(true);
      if (lenis) lenis.stop();
      const first = panel && panel.querySelector("a, button");
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 300);
    };

    const close = (restoreFocus = true) => {
      if (!isActive()) return;
      setStatus(false);
      if (lenis) lenis.start();
      if (restoreFocus) {
        const target = toggles[0] || lastFocus;
        if (target && target.focus) target.focus({ preventScroll: true });
      }
    };

    setStatus(false);
    toggles.forEach((btn) => btn.addEventListener("click", () => (isActive() ? close() : open())));
    closers.forEach((el) => el.addEventListener("click", () => close()));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isActive()) close();
    });

    return { close, isActive };
  }

  // aria-current on nav links: copy it from the incoming page (Osmo's sync,
  // matched on the nav only so other [data-barba-update] elements can't shift the order)
  function syncNavState() {
    if (!nextDoc) return;
    const nextNodes = nextDoc.querySelectorAll("nav [data-barba-update]");
    const currentNodes = document.querySelectorAll("nav [data-barba-update]");
    currentNodes.forEach((curr, i) => {
      const next = nextNodes[i];
      if (!next) return;
      const status = next.getAttribute("aria-current");
      if (status !== null) curr.setAttribute("aria-current", status);
      else curr.removeAttribute("aria-current");
      curr.setAttribute("class", next.getAttribute("class") || "");
    });
  }

  // -------------------------------------------------------------------
  // THEME: every page is light (data-page-theme="light", the default).
  // The nav matches what is under it: "light" by default, "dark" while a
  // section tagged data-nav-theme="dark" sits under the nav bar.
  // Runs under reduced motion too (it's legibility, not motion).
  // -------------------------------------------------------------------


  let baseNavTheme = "light";
  let transitioning = false;
  let leaveNavTheme = "light"; // nav theme when the page change started
  let enterNavTheme = "light"; // nav theme the next page shows at its top

  function applyThemeFrom(container) {
    const pageTheme = (container && container.dataset.pageTheme) === "dark" ? "dark" : "light";
    document.body.dataset.pageTheme = pageTheme;
    const transitionEl = document.querySelector("[data-theme-transition]");
    if (transitionEl) transitionEl.dataset.themeTransition = pageTheme;
    baseNavTheme = pageTheme;
  }

  function navLineY() {
    const top = document.querySelector(".twostep-nav__top");
    const r = top ? top.getBoundingClientRect() : null;
    return r && r.height ? r.top + r.height / 2 : 48;
  }

  // The element that carries data-theme-nav: an explicit one if the nav has it,
  // otherwise the nav itself (the CSS only needs it on an ancestor of the bar).
  function navThemeEl() {
    return document.querySelector("[data-theme-nav]") || document.querySelector("[data-twostep-nav]");
  }

  function getNavTheme() {
    const el = navThemeEl();
    return (el && el.dataset.themeNav) || baseNavTheme;
  }

  // .theme-dark carries Webflow's Dark mode for the Color collection. It goes on
  // the bar, not the nav root: the root is a full-screen fixed layer and the class
  // also sets a background color (the CSS keeps the bar itself transparent).
  function setNavTheme(value) {
    const el = navThemeEl();
    if (el && el.dataset.themeNav !== value) el.dataset.themeNav = value;
    const bar = document.querySelector("[data-twostep-nav] .twostep-nav__bar");
    if (bar) bar.classList.toggle("theme-dark", value === "dark");
  }

  // Dark sections of the current page (set per page by initNavTheme)
  let navThemeSections = [];
  let navThemeQueued = false;

  function isOverDark() {
    const y = navLineY();
    return navThemeSections.some((el) => {
      if (!el.isConnected || el.getAttribute("data-nav-theme") !== "dark") return false;
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top <= y && r.bottom > y;
    });
  }

  function updateNavTheme() {
    if (transitioning) return;
    setNavTheme(isOverDark() ? "dark" : baseNavTheme);
  }

  // At most one check per frame, after the scroll position has settled for it
  function queueNavTheme() {
    if (navThemeQueued) return;
    navThemeQueued = true;
    requestAnimationFrame(() => {
      navThemeQueued = false;
      updateNavTheme();
    });
  }

  // Every section that sets a nav theme. The value is read live, so a section
  // can switch its own theme (the v0.7.0 hero did; nothing does right now).
  function initNavTheme(container) {
    navThemeSections = Array.from(container.querySelectorAll("[data-nav-theme]"));
  }

  // Bound once: Lenis drives the native scroll position, so window scroll covers it
  window.addEventListener("scroll", queueNavTheme, { passive: true });
  window.addEventListener("resize", queueNavTheme);
  ScrollTrigger.addEventListener("refresh", queueNavTheme);

  // What the nav will sit over once the next page is scrolled to the top.
  // Measured relative to the container, so its entrance offset doesn't matter.
  function predictNavTheme(container) {
    const y = navLineY();
    const top = container.getBoundingClientRect().top;
    const overDark = Array.from(container.querySelectorAll('[data-nav-theme="dark"]')).some((el) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top - top <= y && r.bottom - top >= y;
    });
    return overDark ? "dark" : baseNavTheme;
  }

  // During a page change: the nav keeps the old page's theme until the panel has
  // passed it, then takes the next page's theme. It only matches the panel while
  // the panel is behind it if the panel itself has data-nav-theme (opt-in).
  function trackTransitionNav() {
    const t = transitionParts();
    if (!t || !t.panel) return;
    const r = t.panel.getBoundingClientRect();
    const y = navLineY();
    if (!r.height || r.top > y) setNavTheme(leaveNavTheme);
    else if (r.bottom < y) setNavTheme(enterNavTheme);
    else setNavTheme(t.panel.getAttribute("data-nav-theme") || leaveNavTheme);
  }

  function stopTransitionNav() {
    gsap.ticker.remove(trackTransitionNav);
    transitioning = false;
    updateNavTheme();
  }

  // -------------------------------------------------------------------
  // PAGE LIFECYCLE
  // initPage(container) builds everything for one page inside a gsap.context,
  // so killPage() reverts every timeline, ScrollTrigger, SplitText and
  // listener in one call. Hook features to data- attributes, never classes.
  // -------------------------------------------------------------------

  // Global parallax (Joseph's attribute API, unchanged):
  //   [data-parallax="trigger"]              the element that drives the scroll range
  //     [data-parallax="target"]             optional child that moves (else the trigger)
  //   data-parallax-direction  vertical | horizontal            (default vertical)
  //   data-parallax-start / -end           % of its own size    (default 20 / -20)
  //   data-parallax-scrub      true or seconds of lag           (default true)
  //   data-parallax-scroll-start / -end    ScrollTrigger positions
  //                                        (default "top bottom" / "bottom top", clamped)
  //   data-parallax-disable    mobile | mobileLandscape | tablet
  // Built per page from initPage; matchMedia rebuilds it when a breakpoint is crossed
  // and mm.revert() on leave kills every tween and ScrollTrigger it made.
  function initParallax(container, cleanups) {
    const triggers = container.querySelectorAll('[data-parallax="trigger"]');
    if (!triggers.length) return;
    const mm = gsap.matchMedia();
    mm.add({
      isMobile: "(max-width: 479px)",
      isMobileLandscape: "(max-width: 767px)",
      isTablet: "(max-width: 991px)",
      isDesktop: "(min-width: 992px)"
    }, (context) => {
      const { isMobile, isMobileLandscape, isTablet } = context.conditions;
      triggers.forEach((trigger) => {
        const disable = trigger.getAttribute("data-parallax-disable");
        if (
          (disable === "mobile" && isMobile) ||
          (disable === "mobileLandscape" && isMobileLandscape) ||
          (disable === "tablet" && isTablet)
        ) return;

        const target = trigger.querySelector('[data-parallax="target"]') || trigger;
        const direction = trigger.getAttribute("data-parallax-direction") || "vertical";
        const prop = direction === "horizontal" ? "xPercent" : "yPercent";

        const scrubAttr = trigger.getAttribute("data-parallax-scrub");
        const startAttr = trigger.getAttribute("data-parallax-start");
        const endAttr = trigger.getAttribute("data-parallax-end");
        const scrub = scrubAttr === null || scrubAttr === "true" ? true : parseFloat(scrubAttr);
        const startVal = startAttr !== null ? parseFloat(startAttr) : 20;
        const endVal = endAttr !== null ? parseFloat(endAttr) : -20;

        const scrollStart = `clamp(${trigger.getAttribute("data-parallax-scroll-start") || "top bottom"})`;
        const scrollEnd = `clamp(${trigger.getAttribute("data-parallax-scroll-end") || "bottom top"})`;

        gsap.fromTo(target, { [prop]: startVal }, {
          [prop]: endVal,
          ease: "none",
          scrollTrigger: { trigger, start: scrollStart, end: scrollEnd, scrub }
        });
      });
    });
    cleanups.push(() => mm.revert());
  }

  // Footer parallax reveal (Osmo): the footer content starts pulled up and
  // darkened, and settles as the footer scrolls into view. Scrubbed to scroll.
  // Reduced motion: the footer just sits there, fully visible.
  function initFooterParallax(container) {
    container.querySelectorAll("[data-footer-parallax]").forEach((el) => {
      const inner = el.querySelector("[data-footer-parallax-inner]");
      const dark = el.querySelector("[data-footer-parallax-dark]");
      if (!inner && !dark) return;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "clamp(top bottom)",
          end: "clamp(top top)",
          scrub: true
        }
      });
      if (inner) tl.from(inner, { yPercent: -25, ease: "linear" });
      if (dark) tl.from(dark, { opacity: 0.5, ease: "linear" }, "<");
    });
  }

  // -------------------------------------------------------------------
  // ANIMATED GRADIENT (v0.19.0; the footer moment, prototype approved by Joseph 2026-12-09)
  // Put data-gradient on the element that should glow (the footer's
  // [data-footer-parallax-inner], so the glow rides the parallax). The script adds a
  // WebGL canvas as its first child, behind its content, so the element keeps its own
  // #161616 background and its content stays on top. No CSS needed: the canvas styles
  // itself, and the element becomes position: relative only if it was static.
  // Settings: GRADIENT at the top of the script; any one can be overridden on the
  // element with data-gradient-<name> (data-gradient-grain-size, -grain-fps, ...).
  // Guards: frame cap, a pixel budget (GRADIENT.maxPixels), stops when off-screen or
  // the tab is hidden, one still frame under reduced motion, CSS glow if WebGL is
  // missing. Built per Barba page; on leave the GPU context is released.
  // -------------------------------------------------------------------

  const GRAD_VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const GRAD_FS = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "uniform vec2 uR;uniform float uT,uS,uW,uG,uM,uF,uZ;uniform vec3 uL,uB,uD,uH;",
    "float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}",
    "float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}",
    "void main(){",
    // domain-warped noise: two layers of fbm bend the third
    " vec2 p=gl_FragCoord.xy/uR.y*uS;float t=uT;",
    " vec2 q=vec2(fbm(p+vec2(0.,t*.6)),fbm(p+vec2(5.2,1.3)-t*.4));",
    " vec2 r=vec2(fbm(p+uW*q+vec2(1.7,9.2)+t*.3),fbm(p+uW*q+vec2(8.3,2.8)-t*.25));",
    " float f=smoothstep(.2,.8,fbm(p+uW*r));",
    // colour ramp: ground, burnt, orange, gold; hotter toward the bottom edge
    " float y=gl_FragCoord.y/uR.y;",
    " float k=clamp(f*1.15-.15+(uM-.5)*1.1+(.35-y)*.6,0.,1.);",
    " vec3 c=mix(uL,uD,smoothstep(.15,.5,k));",
    " c=mix(c,uB,smoothstep(.5,.85,k));",
    " c=mix(c,uH,smoothstep(.85,1.,k)*.7);",
    // grain in CSS pixels (uZ = size x render scale), stronger on the bright areas; plus dither
    " vec2 gp=gl_FragCoord.xy/uZ+uF*vec2(37.1,91.7);",
    " float g=n(gp)*.6+h(gp*1.7)*.4-.5;",
    " c+=g*uG*(.06+.12*dot(c,vec3(.299,.587,.114)))+(h(gl_FragCoord.xy+3.)-.5)/255.;",
    " gl_FragColor=vec4(c,1.);",
    "}"
  ].join("\n");

  function gradRgb(hex) {
    let s = String(hex).trim().replace("#", "");
    if (s.length === 3) s = s.replace(/./g, "$&$&");
    if (!/^[0-9a-f]{6}$/i.test(s)) return null;
    return [0, 2, 4].map((i) => parseInt(s.substr(i, 2), 16) / 255);
  }

  function gradHsl(c) {
    const [r, g, b] = c, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
    }
    return [h, s, l];
  }

  function gradFromHsl(h, s, l) {
    h = ((h % 1) + 1) % 1;
    s = Math.min(1, Math.max(0, s));
    l = Math.min(1, Math.max(0, l));
    const f = (n) => {
      const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l);
      return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return [f(0), f(8), f(4)];
  }

  // Derived tones (same maths as the prototype): burnt shadow pulled toward red,
  // gold highlight pushed toward yellow; warmth widens both shifts.
  function gradPalette(o) {
    const base = gradRgb(o.color) || gradRgb(GRADIENT.color);
    const bg = gradRgb(o.bg) || gradRgb(GRADIENT.bg);
    const [h, s, l] = gradHsl(base), w = o.warmth;
    return {
      bg, base,
      deep: gradFromHsl(h - (0.015 + 0.03 * w), s * 1.05, l * 0.42),
      hi: gradFromHsl(h + (0.01 + 0.025 * w), s, Math.min(0.8, l + 0.16))
    };
  }

  function gradCss(c) {
    return "rgb(" + c.map((v) => Math.round(v * 255)).join(",") + ")";
  }

  function initGradients(container, cleanups) {
    container.querySelectorAll("[data-gradient]").forEach((el) => {
      // Settings: GRADIENT, overridden per element (grainSize -> data-gradient-grain-size)
      const o = {};
      Object.keys(GRADIENT).forEach((key) => {
        const raw = el.getAttribute("data-gradient-" + key.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()));
        const num = typeof GRADIENT[key] === "number";
        const val = raw === null || raw === "" ? GRADIENT[key] : num ? parseFloat(raw) : raw;
        o[key] = num && !isFinite(val) ? GRADIENT[key] : val;
      });
      const pal = gradPalette(o);

      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.style.isolation = "isolate";
      el.style.overflow = "hidden";

      // No WebGL: a still CSS glow in the same tones
      const fallback = () => {
        el.style.backgroundImage =
          "radial-gradient(60% 55% at 75% 100%," + gradCss(pal.base) + " 0%,transparent 70%)," +
          "radial-gradient(80% 70% at 65% 105%," + gradCss(pal.deep) + " 0%,transparent 75%)";
      };

      const cv = document.createElement("canvas");
      cv.setAttribute("aria-hidden", "true");
      cv.setAttribute("data-gradient-canvas", "");
      cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;opacity:0;transition:opacity .8s ease";
      const gl = cv.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "low-power" });
      if (!gl) return fallback();

      const shader = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.warn("[FabCo] gradient shader:", gl.getShaderInfoLog(s));
          return null;
        }
        return s;
      };
      const vs = shader(gl.VERTEX_SHADER, GRAD_VS);
      const fs = shader(gl.FRAGMENT_SHADER, GRAD_FS);
      const prog = vs && fs && gl.createProgram();
      if (prog) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
      }
      if (!prog || !gl.getProgramParameter(prog, gl.LINK_STATUS)) return fallback();
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aLoc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(aLoc);
      gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
      const U = {};
      ["uR", "uT", "uS", "uW", "uG", "uM", "uF", "uZ", "uL", "uB", "uD", "uH"].forEach((k) => (U[k] = gl.getUniformLocation(prog, k)));
      // Fixed for the element's life: set once
      gl.uniform1f(U.uS, o.scale);
      gl.uniform1f(U.uW, o.warp);
      gl.uniform1f(U.uG, o.grain);
      gl.uniform1f(U.uM, o.mix);
      gl.uniform3fv(U.uL, pal.bg);
      gl.uniform3fv(U.uB, pal.base);
      gl.uniform3fv(U.uD, pal.deep);
      gl.uniform3fv(U.uH, pal.hi);
      el.prepend(cv);

      let scale = 1, running = false, inView = false, raf = 0, last = 0, prev = 0, time = 0, seed = 0, grainLast = 0, lost = false;

      // Render size: device pixels, capped at 1.5x and at the pixel budget. Soft shapes
      // hide the upscale; grain is drawn in CSS pixels so it keeps its size.
      const resize = () => {
        const w = el.clientWidth, hgt = el.clientHeight;
        if (!w || !hgt) return;
        scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(o.maxPixels / (w * hgt)));
        const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(hgt * scale));
        if (cv.width !== cw || cv.height !== ch) {
          cv.width = cw;
          cv.height = ch;
          gl.viewport(0, 0, cw, ch);
        }
      };
      const draw = () => {
        if (lost) return;
        resize();
        gl.uniform2f(U.uR, cv.width, cv.height);
        gl.uniform1f(U.uT, time);
        gl.uniform1f(U.uF, seed);
        gl.uniform1f(U.uZ, Math.max(0.5, o.grainSize * scale));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const tick = (now) => {
        raf = requestAnimationFrame(tick);
        if (now - last < 1000 / o.fps - 1) return;
        const dt = prev ? Math.min(0.1, (now - prev) / 1000) : 0;
        prev = last = now;
        time += dt * o.speed * 0.25;
        if (o.grainFps > 0 && now - grainLast >= 1000 / o.grainFps) {
          seed = (seed + 1) % 97;
          grainLast = now;
        }
        draw();
      };
      const start = () => {
        if (running || lost || !inView || document.hidden || rmMQ.matches) return;
        running = true;
        prev = 0;
        raf = requestAnimationFrame(tick);
      };
      const stop = () => {
        running = false;
        cancelAnimationFrame(raf);
      };
      const onVis = () => (document.hidden ? stop() : start());
      const onMotion = () => {
        if (rmMQ.matches) {
          stop();
          draw();
        } else start();
      };
      const onLost = (e) => {
        e.preventDefault();
        lost = true;
        stop();
        cv.style.opacity = "0";
        fallback();
      };

      draw(); // first frame now, so the fade-in never shows an empty canvas
      requestAnimationFrame(() => (cv.style.opacity = "1"));
      const io = new IntersectionObserver((entries) => {
        inView = entries[entries.length - 1].isIntersecting;
        inView ? start() : stop();
      }, { rootMargin: "100px 0px" });
      io.observe(el);
      const ro = new ResizeObserver(() => {
        if (!running) draw();
      });
      ro.observe(el);
      document.addEventListener("visibilitychange", onVis);
      if (rmMQ.addEventListener) rmMQ.addEventListener("change", onMotion);
      cv.addEventListener("webglcontextlost", onLost);

      cleanups.push(() => {
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        if (rmMQ.removeEventListener) rmMQ.removeEventListener("change", onMotion);
        cv.removeEventListener("webglcontextlost", onLost);
        // Free the GPU context now (browsers allow only a handful at once)
        const ext = gl.getExtension("WEBGL_lose_context");
        if (ext) ext.loseContext();
        cv.remove();
      });
    });
  }

  // -------------------------------------------------------------------
  // HEADER GLOW (v1.25.0; prototype on About, 2026-12-18)
  // Put data-glow on a page header section. The script adds a WebGL canvas at the top of
  // it: the footer gradient's flow (same domain-warped noise and grain) in brand orange
  // only, shaped into a soft oval on the paper colour. Its centre sits above the section,
  // so only its bottom part (GLOW.visible) hangs into the header; the swirls show as
  // thicker and thinner orange. Same layer as the data-blob glows (z -2, under content).
  // Cost: the canvas covers only the oval's box, at CSS-pixel resolution (about 0.35 Mpx
  // on a 1440 screen).
  // Guards: nothing is drawn until the page has loaded and the intro has started (it
  // can't compete with the first paint); it stops when scrolled out of view or the tab
  // is hidden, so it never runs together with the footer gradient; one still frame
  // under reduced motion, on data-saver / low-memory devices, or if the first frames run
  // slow; no WebGL = nothing (the header still has its CSS blobs). Built per Barba page;
  // on leave the GPU context is released.
  // Staging switches (remove before launch): ?glow puts data-glow on the page's first
  // section (never Home); ?glow=tune does the same and adds a slider panel with a
  // "Copy values" button. Remembered for the visit; ?glow=off clears it.
  // -------------------------------------------------------------------

  const GLOW_FS = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "uniform vec2 uR;uniform float uT,uK,uD,uO,uX,uY,uW,uA,uL,uS,uM,uZ,uN,uF;uniform vec3 uB;",
    "float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}",
    "float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}",
    "void main(){",
    // CSS pixels, y down from the canvas top (= the header's top edge)
    " vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uK;",
    // oval: uD wide, uD*uO tall, centred at (uX, uY) in canvas CSS pixels (above the
    // canvas top when it hangs from a header's edge)
    " float H=uD*uO;",
    " vec2 c0=vec2(uX,uY);",
    " vec2 q=(px-c0)/vec2(uD*.5,H*.5);",
    " float t=uT;",
    // the footer's flow (noise measured in pixels, so the oval doesn't stretch it)
    " vec2 p=(px-c0)/(uD*.5)*uS+vec2(3.1,7.7);",
    " vec2 w=vec2(fbm(p+vec2(0.,t*.6)),fbm(p+vec2(5.2,1.3)-t*.4));",
    " vec2 r=vec2(fbm(p+uW*w+vec2(1.7,9.2)+t*.3),fbm(p+uW*w+vec2(8.3,2.8)-t*.25));",
    " float f=smoothstep(.2,.8,fbm(p+uW*r));",
    // soft body whose rim follows the flow, thickest in the middle
    " float d=length(q)+(f-.5)*.3;",
    " float m=1.-smoothstep(.25,1.,d);",
    " float k=clamp(f*1.15-.15+(uM-.5)*1.1+(m-.5)*.6,0.,1.);",
    // brand orange only: the swirls show as thicker and thinner colour
    " float a=smoothstep(.04,.6,k)*smoothstep(0.,.3,m)*uA;",
    " vec3 c=mix(uB,vec3(1.),uL);",
    // the footer's grain, in CSS pixels
    " vec2 gp=gl_FragCoord.xy/uZ+uF*vec2(37.1,91.7);",
    " float g=n(gp)*.6+h(gp*1.7)*.4-.5;",
    " c+=g*uN*.1;",
    " a=clamp(a+g*uN*.18*a,0.,1.);",
    " gl_FragColor=vec4(c*a,a);",
    "}"
  ].join("\n");

  // Staging preview switch: "" (off), "1" (glow on the first section), "tune" (+ panel),
  // "hero" (Home hero glow in place of its CSS blob), or "hero,tune"
  function glowPreview() {
    try {
      const v = new URLSearchParams(location.search).get("glow");
      if (v !== null) sessionStorage.setItem("fabcoGlow", v === "off" || v === "0" ? "" : v || "1");
      return sessionStorage.getItem("fabcoGlow") || "";
    } catch (e) {
      return "";
    }
  }

  // The Home hero preset (preview only until it is set in the Designer): the glow sits
  // where the CSS hero blob was, centred 76% across and 88% down the hero
  const GLOW_HERO = { x: "76", y: "88", size: "0.84", oval: "0.55" };

  function initGlows(container, opts, cleanups) {
    const preview = glowPreview();
    const flags = preview.split(",");
    const hero = container.querySelector("[data-hero]");
    if (hero && flags.includes("hero") && !hero.hasAttribute("data-glow")) {
      hero.setAttribute("data-glow", "");
      Object.keys(GLOW_HERO).forEach((k) => hero.setAttribute("data-glow-" + k, GLOW_HERO[k]));
    }
    if (preview && !flags.includes("hero") && !container.querySelector("[data-glow], [data-hero]")) {
      const first = container.querySelector("section");
      if (first) first.setAttribute("data-glow", "");
    }
    // A hero with the glow drops its CSS blob (the glow replaces it)
    if (hero && hero.hasAttribute("data-glow")) {
      hero.querySelectorAll('[data-blob="hero"]').forEach((b) => (b.style.display = "none"));
    }
    container.querySelectorAll("[data-glow]").forEach((el) => {
      const o = {};
      Object.keys(GLOW).forEach((key) => {
        const raw = el.getAttribute("data-glow-" + key.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()));
        const num = typeof GLOW[key] === "number";
        const val = raw === null || raw === "" ? GLOW[key] : num ? parseFloat(raw) : raw;
        o[key] = num && !isFinite(val) ? GLOW[key] : val;
      });
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--_color---accent");
      const base = gradRgb(o.color) || gradRgb(accent) || gradRgb("#f79520");

      if (getComputedStyle(el).position === "static") el.style.position = "relative";

      const cv = document.createElement("canvas");
      cv.setAttribute("aria-hidden", "true");
      cv.setAttribute("data-glow-canvas", "");
      cv.style.cssText = "position:absolute;top:0;z-index:-2;pointer-events:none;opacity:0";
      const gl = cv.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: "low-power" });
      if (!gl) return;

      const shader = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.warn("[FabCo] glow shader:", gl.getShaderInfoLog(s));
          return null;
        }
        return s;
      };
      const vs = shader(gl.VERTEX_SHADER, GRAD_VS);
      const fs = shader(gl.FRAGMENT_SHADER, GLOW_FS);
      const prog = vs && fs && gl.createProgram();
      if (prog) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
      }
      if (!prog || !gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aLoc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(aLoc);
      gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
      const U = {};
      ["uR", "uT", "uK", "uD", "uO", "uX", "uY", "uW", "uA", "uL", "uS", "uM", "uZ", "uN", "uF", "uB"].forEach((k) => (U[k] = gl.getUniformLocation(prog, k)));
      // Settings that live in uniforms (set again when the tuning panel changes one)
      const setUniforms = () => {
        gl.uniform1f(U.uO, Math.max(0.1, o.oval));
        gl.uniform1f(U.uW, o.warp);
        gl.uniform1f(U.uA, Math.min(1, Math.max(0, o.strength)));
        gl.uniform1f(U.uL, Math.min(1, Math.max(0, o.light)));
        gl.uniform1f(U.uS, o.scale);
        gl.uniform1f(U.uM, o.mix);
        gl.uniform1f(U.uN, o.grain);
      };
      setUniforms();
      gl.uniform1f(U.uF, Math.floor(Math.random() * 97));
      gl.uniform3fv(U.uB, base);
      gl.clearColor(0, 0, 0, 0);
      el.prepend(cv);

      // Weak device: data saver, 2 GB memory or less, or 2 cores or fewer gets one still frame
      const nav = navigator, conn = nav.connection || {};
      let still = !!conn.saveData || (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2);
      let K = 1; // render scale: CSS pixels (the grain needs them), less on very big headers (GLOW.maxPixels)
      let started = false, running = false, inView = false, raf = 0, last = 0, prev = 0, time = Math.random() * 40, slow = 0, frames = 0, lost = false, timer = 0;

      // The canvas covers only the oval's box: centred on x; from the top edge down to where
      // the falloff (plus the flowing rim) ends, or around the centre when y is set
      let boxLeft = 0, boxTop = 0;
      const layout = () => {
        const w = el.clientWidth, hgt = el.clientHeight;
        if (!w || !hgt) return false;
        const D = Math.max(o.size * w, Math.min(o.minSize, w * 1.2));
        const H = D * Math.max(0.1, o.oval);
        const half = D * 0.6;
        const cx = (w * o.x) / 100;
        const left = Math.max(0, Math.round(cx - half));
        const right = Math.min(w, Math.round(cx + half));
        let top = 0, boxH, cyRel;
        if (o.y >= 0) {
          const cy = (hgt * o.y) / 100;
          top = Math.max(0, Math.round(cy - H * 0.5 - D * 0.12));
          boxH = Math.max(1, Math.ceil(cy + H * 0.5 + D * 0.12) - top);
          cyRel = cy - top;
        } else {
          const vis = Math.min(0.6, Math.max(0.05, o.visible));
          boxH = Math.min(hgt, Math.ceil(H * vis + D * 0.12));
          cyRel = -(0.5 - vis) * H;
        }
        const bw = Math.max(1, right - left);
        boxLeft = left;
        boxTop = top;
        K = Math.min(window.devicePixelRatio || 1, 1, Math.sqrt(o.maxPixels / (bw * boxH)));
        cv.style.left = left + "px";
        cv.style.top = top + "px";
        cv.style.width = bw + "px";
        cv.style.height = boxH + "px";
        const cw = Math.max(1, Math.round(bw * K)), ch = Math.max(1, Math.round(boxH * K));
        if (cv.width !== cw || cv.height !== ch) {
          cv.width = cw;
          cv.height = ch;
          gl.viewport(0, 0, cw, ch);
        }
        gl.uniform1f(U.uD, D);
        gl.uniform1f(U.uX, cx - left);
        gl.uniform1f(U.uY, cyRel);
        return true;
      };
      const draw = () => {
        if (lost || !layout()) return;
        gl.uniform2f(U.uR, cv.width, cv.height);
        gl.uniform1f(U.uK, cv.width / parseFloat(cv.style.width));
        gl.uniform1f(U.uT, time);
        gl.uniform1f(U.uZ, Math.max(0.5, o.grainSize * K));
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (probes.length && performance.now() - probeAt > 90) readProbes();
      };

      // Probes (v1.27.0): other code (the hero mark's lights) can ask how thick the glow is
      // at points of the element. Read back from the frame just drawn, a few pixels at most
      // 11 times a second, so the answer matches what is on screen.
      const probes = [], px1 = new Uint8Array(4);
      let probeAt = 0;
      const readProbes = () => {
        probeAt = performance.now();
        const ch = cv.height, k = cv.width / parseFloat(cv.style.width);
        probes.forEach((pr) => {
          const x = Math.round((pr.x - boxLeft) * k), y = Math.round(ch - 1 - (pr.y - boxTop) * k);
          if (x < 0 || y < 0 || x >= cv.width || y >= ch) return (pr.v = 0);
          gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px1);
          pr.v = px1[3] / 255;
        });
      };
      let shownAt = 0;
      el.__fabcoGlow = {
        // points: [{x, y}] in CSS px from the element's top left; returns the same objects,
        // each with v = glow opacity there (0-1), already scaled by the fade-in
        probe(points) {
          probes.length = 0;
          points.forEach((p) => probes.push(p));
        },
        presence() {
          if (!started || lost) return 0;
          return Math.min(1, (performance.now() - shownAt) / (o.fade * 1000));
        }
      };
      const tick = (now) => {
        raf = requestAnimationFrame(tick);
        if (now - last < 1000 / o.fps - 1) return;
        const dt = prev ? (now - prev) / 1000 : 0;
        // Slow-device check over the first second: mostly long frames = settle on a still
        if (prev && ++frames <= 30 && dt > 0.07 && ++slow > 12) {
          still = true;
          stop();
          return;
        }
        prev = last = now;
        time += Math.min(0.1, dt) * o.speed * 0.25;
        draw();
      };
      const canRun = () => started && !still && !lost && inView && !document.hidden && !rmMQ.matches && o.speed > 0;
      const start = () => {
        if (running || !canRun()) return;
        running = true;
        prev = 0;
        raf = requestAnimationFrame(tick);
      };
      const stop = () => {
        running = false;
        cancelAnimationFrame(raf);
      };
      const onVis = () => (document.hidden ? stop() : start());
      const onMotion = () => (rmMQ.matches ? stop() : start());
      const onLost = (e) => {
        e.preventDefault();
        lost = true;
        stop();
        cv.style.opacity = "0";
      };

      // Begin after the page has loaded and the intro is under way: first frame, fade in, run
      const begin = () => {
        if (started || lost) return;
        started = true;
        shownAt = performance.now();
        draw();
        cv.style.transition = "opacity " + (rmMQ.matches ? 0.4 : o.fade) + "s ease";
        requestAnimationFrame(() => (cv.style.opacity = "1"));
        start();
      };
      const schedule = () => {
        timer = setTimeout(begin, Math.max(0, ((opts && opts.delay) || 0) + o.delay) * 1000);
      };
      const onLoad = () => schedule();
      if (document.readyState === "complete") schedule();
      else window.addEventListener("load", onLoad, { once: true });

      const io = new IntersectionObserver((entries) => {
        inView = entries[entries.length - 1].isIntersecting;
        inView ? start() : stop();
      });
      io.observe(el);
      const ro = new ResizeObserver(() => {
        if (started && !running) draw();
      });
      ro.observe(el);
      document.addEventListener("visibilitychange", onVis);
      if (rmMQ.addEventListener) rmMQ.addEventListener("change", onMotion);
      cv.addEventListener("webglcontextlost", onLost);

      // Staging tuning panel (?glow=tune) talks to the glow through this
      const tuner = {
        o,
        set(key, val) {
          o[key] = val;
          setUniforms();
          if (key === "speed") (val > 0 ? start() : stop());
          if (!running) draw();
        }
      };
      if (flags.includes("tune")) glowTunePanel(el, tuner, cleanups);

      cleanups.push(() => {
        stop();
        clearTimeout(timer);
        window.removeEventListener("load", onLoad);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        if (rmMQ.removeEventListener) rmMQ.removeEventListener("change", onMotion);
        cv.removeEventListener("webglcontextlost", onLost);
        const ext = gl.getExtension("WEBGL_lose_context");
        if (ext) ext.loseContext();
        cv.remove();
        delete el.__fabcoGlow;
      });
    });
  }

  // ?glow=tune: a small slider panel (staging only; delete with the switch before launch).
  // "Copy values" copies the data-glow-* attributes that differ from GLOW, ready to paste
  // into the Designer or to send to Claude for new defaults.
  const GLOW_TUNE = [
    ["size", "Width (share of header)", 0.3, 1.2, 0.01],
    ["oval", "Height (share of width)", 0.3, 1.2, 0.01],
    ["visible", "How much shows", 0.1, 0.6, 0.01],
    ["x", "Position across (%)", 0, 100, 1],
    ["y", "Centre down (%; -1 = hang from top)", -1, 100, 1],
    ["strength", "Opacity", 0.1, 1, 0.01],
    ["light", "Lighter (toward white)", 0, 0.8, 0.01],
    ["mix", "Fill", 0, 1, 0.01],
    ["scale", "Swirl size (lower = bigger)", 0.5, 3, 0.05],
    ["warp", "Swirl bend", 0, 1.5, 0.05],
    ["speed", "Speed", 0, 3, 0.05],
    ["grain", "Grain", 0, 1.5, 0.02]
  ];
  const GLOW_TUNE_MARK = [
    ["glowReflect", "Mark: heat light follows the glow", 0, 3, 0.05],
    ["glowBounce", "Mark: glow on the undersides", 0, 2, 0.05],
    ["glowDrift", "Mark: light slides to the hot side", 0, 2, 0.05]
  ];

  function glowTunePanel(el, tuner, cleanups) {
    const box = document.createElement("div");
    box.setAttribute("data-glow-tune", "");
    box.setAttribute("data-lenis-prevent", "");
    box.style.cssText =
      "position:fixed;right:12px;bottom:12px;z-index:2147483000;width:260px;max-height:80vh;overflow:auto;" +
      "background:#fff;color:#161616;border:1px solid #c6ccd2;padding:12px;font:12px/1.3 system-ui,sans-serif;box-shadow:0 4px 20px rgba(0,0,0,.08)";
    const title = document.createElement("div");
    title.textContent = "Header glow (staging)";
    title.style.cssText = "font-weight:600;margin-bottom:8px";
    box.appendChild(title);
    // On the Home hero, three more sliders tune the mark's reflection (MARK.glow*)
    const markRows = el.hasAttribute("data-hero") ? GLOW_TUNE_MARK : [];
    const rows = GLOW_TUNE.map((r) => [r, () => tuner.o[r[0]], (v) => tuner.set(r[0], v)])
      .concat(markRows.map((r) => [r, () => MARK[r[0]], (v) => (MARK[r[0]] = v)]));
    rows.forEach(([[key, label, min, max, step], get, set]) => {
      const row = document.createElement("label");
      row.style.cssText = "display:block;margin-bottom:8px";
      const top = document.createElement("div");
      top.style.cssText = "display:flex;justify-content:space-between";
      const name = document.createElement("span");
      name.textContent = label;
      const val = document.createElement("span");
      val.textContent = get();
      top.append(name, val);
      const input = document.createElement("input");
      input.type = "range";
      input.min = min;
      input.max = max;
      input.step = step;
      input.value = get();
      input.style.cssText = "width:100%;accent-color:#f79520";
      input.addEventListener("input", () => {
        const v = parseFloat(input.value);
        val.textContent = v;
        set(v);
      });
      row.append(top, input);
      box.appendChild(row);
    });
    const out = document.createElement("textarea");
    out.readOnly = true;
    out.style.cssText = "width:100%;height:64px;font:11px/1.3 ui-monospace,monospace;margin-top:4px";
    const copy = document.createElement("button");
    copy.type = "button";
    copy.textContent = "Copy values";
    copy.style.cssText = "width:100%;padding:8px;background:#161616;color:#fff;border:0;cursor:pointer;margin-top:4px";
    copy.addEventListener("click", () => {
      const parts = GLOW_TUNE.map(([key]) => key)
        .filter((key) => tuner.o[key] !== GLOW[key])
        .map((key) => "data-glow-" + key + '="' + tuner.o[key] + '"')
        .concat(markRows.map(([key]) => "MARK." + key + " = " + MARK[key]));
      out.value = parts.length ? parts.join("\n") : "(all defaults)";
      out.select();
      if (navigator.clipboard) navigator.clipboard.writeText(out.value).catch(() => {});
      copy.textContent = "Copied";
      setTimeout(() => (copy.textContent = "Copy values"), 1200);
    });
    box.append(copy, out);
    document.body.appendChild(box);
    cleanups.push(() => box.remove());
  }

  // -------------------------------------------------------------------
  // REVEALS (v0.13.0): attribute-driven, per page.
  //   data-reveal="lines"    on a heading or paragraph (or a Rich Text block: each
  //                          paragraph/heading inside reveals in turn)
  //   data-reveal="chars"    (or "letters", v1.6.0) on a one-line heading: the characters
  //                          rise one after another, same ease and duration as lines
  //   data-reveal="image"    (v1.16.0) on a photo's wrapper (or the img itself): it
  //                          uncovers from the bottom up while the photo settles from a
  //                          slight zoom. Header photos use it with data-reveal-delay.
  //   data-reveal="stagger"  on the element that holds the cards (or a button row:
  //                          each button rises in turn). Items are:
  //                          any [data-reveal-item] inside it, else the Collection
  //                          Items of a CMS list inside it, else its direct children
  //   Options (all optional, on the same element):
  //     data-reveal-delay="0.2"     extra seconds before it starts
  //     data-reveal-stagger="0.08"  seconds between lines / characters / cards
  //     data-reveal-y="1.5"         stagger only: rise distance in em (0 = fade only)
  //     data-reveal-duration="1"    seconds per line / card
  //     data-reveal-ease="power2.out"  any GSAP ease name
  //   Defaults: REVEAL at the top of the script.
  // Photos in a lines heading (v1.12.0, automatic): an absolutely positioned img (or
  // picture) sitting beside a data-reveal="lines" heading in the same wrapper, e.g.
  // .lines-heading_wrapper > h2 + img.lines-image, rises inside its own box with the
  // line it sits on (same ease and duration), REVEAL.imageLag after that line starts.
  // data-reveal-image on any element in the wrapper animates it too, positioned or not;
  // data-reveal-image="none" leaves one alone.
  // Content in the first screen plays as the page appears (opts.delay); the rest
  // plays once as it scrolls in. Their ScrollTriggers are made in ready(), after
  // the page has been scrolled to the top and measured, so a page change can't
  // fire them early. The Global CSS hides [data-reveal] until it is set up, with
  // a 3 s CSS failsafe in case this script never runs.
  // -------------------------------------------------------------------

  function numAttr(el, name, fallback) {
    const v = parseFloat(el.getAttribute(name));
    return isNaN(v) ? fallback : v;
  }

  // In the first screen of the page, measured from the container's top, so it is
  // right during a page change too (the incoming page is pinned at the top then).
  // v1.17.1: anything whose top shows at all joins the load sequence (was 88% of the
  // screen, so cards peeking in at the bottom of a laptop screen waited for a scroll).
  function inFirstScreen(el, container) {
    const r = el.getBoundingClientRect();
    const top = r.top - container.getBoundingClientRect().top;
    return r.height + r.width > 0 && top < window.innerHeight - 8;
  }

  // Rich Text (or any wrapper of text blocks): split its blocks one by one
  const TEXT_BLOCKS = "p, h1, h2, h3, h4, h5, h6, li, blockquote, figcaption";
  function lineTargets(el) {
    if (el.matches(TEXT_BLOCKS)) return [el];
    const blocks = Array.from(el.children).filter((c) => c.matches(TEXT_BLOCKS) || c.matches("ul, ol"));
    if (!blocks.length) return [el];
    return blocks.flatMap((b) => (b.matches("ul, ol") ? Array.from(b.children) : [b]));
  }

  // Photos that belong to a lines heading (see above). Only when the heading's parent
  // holds no other reveal, so a section's own photos are never picked up.
  function headingImages(el) {
    const wrap = el.parentElement;
    if (!wrap || wrap.querySelectorAll("[data-reveal]").length !== 1) return [];
    const marked = Array.from(wrap.querySelectorAll("[data-reveal-image]"));
    const placed = Array.from(wrap.children).filter((c) =>
      c !== el && c.matches("img, picture") && getComputedStyle(c).position === "absolute");
    return marked.concat(placed.filter((c) => marked.indexOf(c) < 0))
      .filter((c) => c.getAttribute("data-reveal-image") !== "none");
  }

  // Which line a photo sits on: the line whose vertical middle is nearest the photo's.
  function nearestLine(img, lines) {
    const r = img.getBoundingClientRect();
    const mid = r.top + r.height / 2;
    let best = 0, bestD = Infinity;
    lines.forEach((ln, i) => {
      const lr = ln.getBoundingClientRect();
      const d = Math.abs(lr.top + lr.height / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  // scrolled: it reveals on scroll (not in the first screen). Headings that do get the
  // slower REVEAL.headingStagger; the hero and paragraphs keep linesStagger.
  function revealLines(el, scrolled) {
    const heading = scrolled && el.matches("h1, h2, h3, h4, h5, h6");
    const stagger = numAttr(el, "data-reveal-stagger", heading ? REVEAL.headingStagger : REVEAL.linesStagger);
    const duration = numAttr(el, "data-reveal-duration", REVEAL.linesDuration);
    const ease = el.getAttribute("data-reveal-ease") || REVEAL.linesEase;
    const tweens = [];
    let played = false;
    const targets = lineTargets(el);
    const images = targets.length === 1 ? headingImages(el) : [];
    const splits = targets.map((target, i) =>
      SplitText.create(target, {
        type: "lines",
        mask: "lines",
        linesClass: "fabco-line",
        autoSplit: true,  // re-split when fonts load or the width changes
        onSplit(self) {
          // One timeline: the lines, then any photos on their line's beat. A photo moves
          // down by its own height while its clip-path trims the same amount off its
          // bottom, so it rises inside a fixed box, exactly like a line in its mask.
          const tw = gsap.timeline({ paused: !played });
          tw.from(self.lines, { yPercent: 115, duration, ease, stagger }, 0);
          images.forEach((img) => {
            const at = nearestLine(img, self.lines) * stagger + REVEAL.imageLag;
            tw.fromTo(img,
              { yPercent: 100, clipPath: "inset(0% 0% 100% 0%)" },
              { yPercent: 0, clipPath: "inset(0% 0% 0% 0%)", duration, ease },
              at);
          });
          tweens[i] = tw;
          // Returned so SplitText reverts the old tween and carries its progress over
          return tw;
        }
      })
    );
    el.setAttribute("data-reveal-ready", "");
    return {
      splits,
      play() {
        if (played) return;
        played = true;
        // Paragraphs of one block follow each other; tweens[i] is read late on
        // purpose, in case a re-split replaced it meanwhile
        tweens.forEach((tw, i) => {
          if (!i) tw.play();
          else gsap.delayedCall(i * REVEAL.blockGap, () => tweens[i] && tweens[i].play());
        });
      }
    };
  }

  // One-line headings: characters rise inside line masks, so the heading still clips
  // cleanly if it wraps on a small screen. SplitText keeps the heading readable to screen
  // readers (aria-label on the heading, the character spans hidden).
  function revealChars(el) {
    const ownStagger = numAttr(el, "data-reveal-stagger", REVEAL.charsStagger);
    const duration = numAttr(el, "data-reveal-duration", REVEAL.linesDuration);
    const ease = el.getAttribute("data-reveal-ease") || REVEAL.linesEase;
    let tween = null;
    let played = false;
    const split = SplitText.create(el, {
      type: "lines, chars",
      mask: "lines",
      linesClass: "fabco-line",
      charsClass: "fabco-char",
      autoSplit: true,
      onSplit(self) {
        const n = self.chars.length || 1;
        tween = gsap.from(self.chars, {
          yPercent: 115,
          duration,
          ease,
          stagger: Math.min(ownStagger, REVEAL.charsSpread / n),
          paused: !played
        });
        return tween;
      }
    });
    el.setAttribute("data-reveal-ready", "");
    return {
      splits: [split],
      play() {
        if (played) return;
        played = true;
        if (tween) tween.play();
      }
    };
  }

  function staggerItems(el) {
    const own = Array.from(el.querySelectorAll("[data-reveal-item]"))
      .filter((n) => n.parentElement.closest("[data-reveal]") === el);
    if (own.length) return own;
    // A Collection List counts only when it is the element, or the element's direct child
    // (v1.22.0): a list nested inside a card (Market fact card "Key services") is content,
    // not the set of cards, so the cards themselves stagger.
    const cms = el.matches(".w-dyn-items") ? el
      : Array.from(el.querySelectorAll(".w-dyn-items")).find((n) => {
          const list = n.closest(".w-dyn-list");
          return list === el || list.parentElement === el;
        });
    if (cms) return Array.from(cms.children);
    return Array.from(el.children);
  }

  function revealStagger(el) {
    const items = staggerItems(el);
    const stagger = numAttr(el, "data-reveal-stagger", REVEAL.cardStagger);
    const y = numAttr(el, "data-reveal-y", REVEAL.cardY);
    const duration = numAttr(el, "data-reveal-duration", REVEAL.cardDuration);
    const ease = el.getAttribute("data-reveal-ease") || REVEAL.cardEase;
    gsap.set(items, { autoAlpha: 0, y: y + "em" });
    el.setAttribute("data-reveal-ready", "");
    const show = (batch, delay) => gsap.to(batch, {
      autoAlpha: 1,
      y: 0,
      duration,
      ease,
      stagger,
      delay: delay || 0,
      overwrite: true,
      clearProps: "transform,opacity,visibility"
    });
    return { items, stagger, show };
  }

  // data-reveal="image" (v1.16.0): the box is clipped from the top down to nothing and
  // opens upwards; the photo inside (or the element itself, if it is the img) settles
  // from REVEAL.imageScale to 1. Scale and clip only, so a parallax on the same photo
  // (yPercent) keeps working.
  function revealImage(el) {
    const media = el.matches("img, picture, video") ? null : el.querySelector("img, video");
    const duration = numAttr(el, "data-reveal-duration", REVEAL.imageDuration);
    const ease = el.getAttribute("data-reveal-ease") || REVEAL.imageEase;
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", duration, ease, clearProps: "clipPath"
    }, 0);
    tl.fromTo(media || el, { scale: REVEAL.imageScale }, {
      scale: 1, duration: duration * 1.15, ease
    }, 0);
    tl.progress(0).pause();
    el.setAttribute("data-reveal-ready", "");
    let played = false;
    return {
      splits: [],
      kill: () => tl.kill(),
      play() { if (!played) { played = true; tl.play(); } }
    };
  }

  // Builds every reveal in the container. Returns ready(): call it once the page
  // is at the top and ScrollTrigger has refreshed, to arm the scroll-ins.
  function initReveals(container, opts, cleanups) {
    const els = Array.from(container.querySelectorAll("[data-reveal]"));
    if (!els.length) return null;
    const startDelay = opts.delay || 0;
    const later = [];

    els.forEach((el) => safe("reveal", () => {
      const type = el.getAttribute("data-reveal");
      const extra = numAttr(el, "data-reveal-delay", 0);

      if (type === "lines" || type === "chars" || type === "letters" || type === "image") {
        const first = inFirstScreen(el, container);
        const r = type === "image" ? revealImage(el)
          : type === "lines" ? revealLines(el, !first) : revealChars(el);
        if (r.kill) cleanups.push(r.kill);
        cleanups.push(() => r.splits.forEach((sp) => sp.revert()));
        if (first) gsap.delayedCall(startDelay + extra, r.play);
        else later.push(() => ScrollTrigger.create({
          trigger: el, start: REVEAL.start, once: true,
          onEnter: () => (extra ? gsap.delayedCall(extra, r.play) : r.play())
        }));
      } else if (type === "stagger") {
        const r = revealStagger(el);
        const now = r.items.filter((it) => inFirstScreen(it, container));
        const rest = r.items.filter((it) => now.indexOf(it) < 0);
        if (now.length) r.show(now, startDelay + extra);
        if (rest.length) later.push(() => ScrollTrigger.batch(rest, {
          start: REVEAL.start, once: true, interval: 0.1,
          onEnter: (batch) => r.show(batch, extra)
        }));
      } else {
        el.setAttribute("data-reveal-ready", "");
      }
    }));

    return () => later.forEach((fn) => safe("reveal scroll", fn));
  }

  // -------------------------------------------------------------------
  // CARD HOVER (v0.13.0, Figma 258:2916 "photo card heat (directional)")
  // Markup: [data-card-hover] on the card, [data-card-hover-media] on the photo
  // wrapper inside it. The look is all CSS (Global CSS section 12): the photo
  // desaturates and a molten heat spot with grain rises from a bottom corner.
  // The script only does two things, once for the whole site:
  //   1. on mouse entry, writes data-card-hover-side="left|right" on the card so
  //      the heat rises from the side the cursor came in from
  //   2. makes the blob grain (an alpha noise tile) and hands it to the CSS as
  //      --fabco-blob-grain: a mask on every blob and card heat (Global CSS section 8)
  // Touch: no hover state (CSS limits it to fine pointers). Keyboard focus shows
  // the hover from the left.
  // -------------------------------------------------------------------

  // Blob grain: the mask's alpha is base ± spread noise (0–255). Lower base / higher spread =
  // grittier and fainter: raise --blob-core/-mid and --card-heat-core/-mid (Global CSS) to match.
  const BLOB_GRAIN = { base: 190, spread: 97 };

  function initCardHover() {
    try {
      document.documentElement.style.setProperty("--fabco-blob-grain", "url(" + grainTile(128, BLOB_GRAIN.spread, BLOB_GRAIN.base) + ")");
    } catch (e) { /* no canvas: blobs without grain */ }

    document.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch") return;
      const card = e.target.closest && e.target.closest("[data-card-hover]");
      if (!card || (e.relatedTarget && card.contains(e.relatedTarget))) return;
      const r = card.getBoundingClientRect();
      const side = e.clientX < r.left + r.width / 2 ? "left" : "right";
      if (card.getAttribute("data-card-hover-side") !== side) card.setAttribute("data-card-hover-side", side);
    }, { passive: true });
  }

  // -------------------------------------------------------------------
  // CARD ARROW SWAP (v0.14.0). Joseph's markup: a circular .card-arrow_wrapper
  // holding one NE arrow, .arrow-icon (attributes work too: data-card-arrow on
  // the wrapper, data-card-arrow-icon on the arrow). Per page, the script:
  //   - copies the arrow (aria-hidden) and stacks the copy on the original
  //   - works out how far the arrow must travel to leave the circle, as a share
  //     of the arrow's own size (the layout scales in em, so the ratio holds)
  //   - makes sure the card triggers it: the nearest [data-card-hover], else the
  //     nearest link gets data-card-hover (no photo inside = arrow only)
  // The motion is CSS (Global CSS section 13), so hover, focus and reduced motion
  // follow the card hover rules. Everything it adds is removed when the page leaves.
  // -------------------------------------------------------------------

  function initCardArrows(container, cleanups) {
    container.querySelectorAll(".card-arrow_wrapper, [data-card-arrow]").forEach((wrap) => {
      // The arrow: marked, or by class, or else the wrapper's single child (any class)
      const icon = wrap.querySelector("[data-card-arrow-icon], .arrow-icon") ||
        (wrap.children.length === 1 ? wrap.firstElementChild : null);
      if (!icon || wrap.hasAttribute("data-card-arrow-ready")) return;
      const stack = icon.parentElement;
      const clone = icon.cloneNode(true);
      clone.removeAttribute("id");
      clone.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      clone.setAttribute("data-card-arrow-clone", "");
      clone.setAttribute("aria-hidden", "true");
      icon.setAttribute("data-card-arrow-main", "");
      stack.setAttribute("data-card-arrow-stack", "");
      stack.appendChild(clone);

      // Centre-to-edge distance plus half the arrow, so it fully clears the circle
      const w = wrap.getBoundingClientRect();
      const a = icon.getBoundingClientRect();
      if (a.width && a.height) {
        const travel = Math.max((w.width / 2 + a.width / 2) / a.width, (w.height / 2 + a.height / 2) / a.height);
        wrap.style.setProperty("--card-arrow-travel", Math.ceil(travel * 105) + "%");
      }
      wrap.setAttribute("data-card-arrow-ready", "");

      let addedHover = null;
      // v1.22.1: stretched-link rows ([data-hover-line] / [data-card-link-root]) are roots too
      if (!wrap.closest("[data-card-hover], [data-hover-line], [data-card-link-root]")) {
        addedHover = wrap.closest("a") || wrap;
        addedHover.setAttribute("data-card-hover", "");
      }

      cleanups.push(() => {
        clone.remove();
        icon.removeAttribute("data-card-arrow-main");
        stack.removeAttribute("data-card-arrow-stack");
        wrap.removeAttribute("data-card-arrow-ready");
        wrap.style.removeProperty("--card-arrow-travel");
        if (addedHover) addedHover.removeAttribute("data-card-hover");
      });
    });
  }

  // -------------------------------------------------------------------
  // LOGO TABS (v0.16.0, renamed v0.16.1; Home Markets, Figma 352:4832)
  // [data-logo-tabs] holds three parts that pair up by order (1st tab = 1st panel =
  // 1st segment):
  //   [data-logo-tabs-list] > [data-logo-tabs-tab]   the tab row (CMS list or static)
  //   [data-logo-tabs-panel]                          one panel per tab
  //   [data-logo-tabs-mark] > [data-logo-tabs-segment="top|right|bottom|left"]
  // Hovering a tab or a part of the mark (mouse/pen) or clicking/tapping it switches.
  // Keyboard: real ARIA tabs (arrows, Home, End). The script only sets data-state
  // ("active" | "inactive") on tabs, panels and segments; Global CSS section 15 animates.
  // Runs under reduced motion too (the CSS drops the movement).
  // -------------------------------------------------------------------
  function initLogoTabs(container, cleanups) {
    const roots = container.querySelectorAll("[data-logo-tabs]");
    if (!roots.length) return;
    const ac = new AbortController();
    const on = { signal: ac.signal };
    const undo = [];
    const setAttr = (el, name, value) => {
      const had = el.getAttribute(name);
      undo.push(() => (had === null ? el.removeAttribute(name) : el.setAttribute(name, had)));
      el.setAttribute(name, value);
    };

    roots.forEach((root, r) => {
      const list = root.querySelector("[data-logo-tabs-list]");
      const tabs = [...root.querySelectorAll("[data-logo-tabs-tab]")];
      const panels = [...root.querySelectorAll("[data-logo-tabs-panel]")];
      const mark = root.querySelector("[data-logo-tabs-mark]");
      const segments = mark ? [...mark.querySelectorAll("[data-logo-tabs-segment]")] : [];
      if (!tabs.length) return;
      const uid = "logo-tabs-" + r + "-";
      let current = -1;

      if (list) setAttr(list, "role", "tablist");
      // The CMS list's own wrapper has role="list"; drop it so the tablist is read cleanly
      if (list && list.parentElement && list.parentElement.getAttribute("role") === "list") setAttr(list.parentElement, "role", "none");
      tabs.forEach((tab, i) => {
        setAttr(tab, "role", "tab");
        setAttr(tab, "id", tab.id || uid + "tab-" + i);
        if (panels[i]) {
          setAttr(panels[i], "role", "tabpanel");
          setAttr(panels[i], "id", panels[i].id || uid + "panel-" + i);
          setAttr(panels[i], "aria-labelledby", tab.id);
          setAttr(tab, "aria-controls", panels[i].id);
        }
      });
      if (mark) setAttr(mark, "aria-hidden", "true");

      function activate(i, focus) {
        if (i < 0 || i >= tabs.length) return;
        if (focus) tabs[i].focus({ preventScroll: true });
        if (i === current) return;
        current = i;
        tabs.forEach((tab, n) => {
          const isOn = n === i;
          tab.setAttribute("data-state", isOn ? "active" : "inactive");
          tab.setAttribute("aria-selected", isOn ? "true" : "false");
          tab.setAttribute("tabindex", isOn ? "0" : "-1");
        });
        panels.forEach((panel, n) => {
          const isOn = n === i;
          panel.setAttribute("data-state", isOn ? "active" : "inactive");
          if (isOn) panel.setAttribute("tabindex", "0");
          else panel.removeAttribute("tabindex");
        });
        segments.forEach((seg, n) => seg.setAttribute("data-state", n === i ? "active" : "inactive"));
      }

      // Start on the tab the Designer marked with data-logo-tabs-start, else the first
      const start = tabs.findIndex((t) => t.hasAttribute("data-logo-tabs-start"));
      activate(start > -1 ? start : 0);

      tabs.forEach((tab, i) => {
        tab.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") activate(i); }, on);
        tab.addEventListener("click", () => activate(i), on);
      });
      if (list) {
        list.addEventListener("keydown", (e) => {
          const last = tabs.length - 1;
          const i = tabs.indexOf(document.activeElement);
          if (i < 0) return;
          let next = -1;
          if (e.key === "ArrowRight" || e.key === "ArrowDown") next = i === last ? 0 : i + 1;
          else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = i === 0 ? last : i - 1;
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = last;
          else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(i); return; }
          if (next < 0) return;
          e.preventDefault();
          activate(next, true);
        }, on);
      }

      // The mark: which segment is under the pointer is decided by direction from the
      // centre. The arms sit on the diagonals: top = upper right, right = lower right,
      // bottom = lower left, left = upper left (v0.21.0)
      if (mark && segments.length) {
        const sectorAt = (e) => {
          const b = mark.getBoundingClientRect();
          const dx = e.clientX - (b.left + b.width / 2);
          const dy = e.clientY - (b.top + b.height / 2);
          if (Math.hypot(dx, dy) > b.width * 0.52) return -1; // outside the circle
          const side = dy < 0 ? (dx > 0 ? "top" : "left") : (dx > 0 ? "right" : "bottom");
          return segments.findIndex((s) => s.getAttribute("data-logo-tabs-segment") === side);
        };
        mark.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") activate(sectorAt(e)); }, on);
        mark.addEventListener("click", (e) => activate(sectorAt(e)), on);
      }
      setAttr(root, "data-logo-tabs-ready", "");
      undo.push(() => [...tabs, ...panels, ...segments].forEach((el) => {
        el.removeAttribute("data-state");
        el.removeAttribute("aria-selected");
        el.removeAttribute("tabindex");
      }));
    });

    cleanups.push(() => {
      ac.abort();
      undo.reverse().forEach((fn) => fn());
    });
  }

  // -------------------------------------------------------------------
  // CAPABILITIES INDEX (v1.7.0, Home Capabilities; replaces the slider, Joseph 2026-12-15)
  // One CMS list does both layouts. Each item holds its index row and its card:
  //   [data-cap-index]                      the Collection List wrapper
  //     [data-cap-index-list]               the Collection List (the grid on desktop)
  //       [data-cap-index-item]             each Collection Item (display: contents on desktop)
  //         [data-cap-index-tab]            the index row (number + name)
  //         [data-cap-index-panel]          wraps the card
  // Desktop and tablet (768px and up): the rows stack in the left column and every card
  // sits in one frame on the right (Global CSS section 19). Hovering a row (mouse) or
  // clicking/tapping it swaps its card in. One card is always showing.
  // Phone (767px and below): an accordion. Tapping a row opens its card under it and
  // closes the open one; tapping the open row closes it.
  // Keyboard: each row is a button (Tab reaches it, Enter/Space opens it); ↑ ↓ Home End
  // move between rows and open them as they go. aria-expanded/aria-controls tell screen
  // readers which card a row shows; closed cards are hidden from them.
  // Card contents (v1.7.1, Joseph): the card frame never moves; what's inside it rises in
  // when its row opens, everything at once, like the hero load: mark each piece with
  //   data-cap-index-anim="lines"   text (heading, summary): lines rise inside masks
  //   data-cap-index-anim="block"   anything else (icon, number): rises inside its own box
  // Start on another row: data-cap-index-start on that row's item (CMS: needs a field), or
  // data-cap-index-open="2" on the root. Reduced motion: instant swaps, no height animation,
  // no rise.
  // TUNE: CAP_INDEX below (phone open/close) and --cap-index-* in Global CSS section 19.
  // -------------------------------------------------------------------
  const CAP_INDEX = {
    phoneQuery: "(max-width: 767px)",
    openDuration: 0.6,   // phone: a card opening / closing
    openEase: "osmo",
    riseDuration: 1.2,   // card contents rising in (the hero's line timing, REVEAL)
    riseEase: "expo.out",
    riseStagger: 0.08    // between lines of one text block (0 = every line at once)
  };

  function initCapIndex(container, cleanups) {
    const roots = container.querySelectorAll("[data-cap-index]");
    if (!roots.length) return;
    const ac = new AbortController();
    const on = { signal: ac.signal };
    const phoneMQ = window.matchMedia(CAP_INDEX.phoneQuery);
    const built = [];

    roots.forEach((root, r) => {
      const items = [...root.querySelectorAll("[data-cap-index-item]")];
      const rows = items.map((item) => ({
        item,
        tab: item.querySelector("[data-cap-index-tab]"),
        panel: item.querySelector("[data-cap-index-panel]")
      })).filter((x) => x.tab && x.panel);
      if (!rows.length) return;
      const list = root.querySelector("[data-cap-index-list]") || rows[0].item.parentElement;
      const uid = "cap-index-" + r + "-";
      let current = -1;
      let phone = phoneMQ.matches;

      // The number of rows, so the frame spans every row whatever the CMS holds
      list.style.setProperty("--cap-index-rows", rows.length);

      // The card's pieces that rise in. Text is split into masked lines once (re-split when
      // fonts load or the width changes); the latest lines are kept on the piece.
      rows.forEach((row) => {
        row.pieces = [...row.panel.querySelectorAll("[data-cap-index-anim]")].map((el) => {
          const piece = { el, lines: null, split: null };
          if (el.getAttribute("data-cap-index-anim") === "lines") {
            piece.split = SplitText.create(el, {
              type: "lines",
              mask: "lines",
              linesClass: "fabco-line",
              autoSplit: true,
              onSplit(self) { piece.lines = self.lines; }
            });
          }
          return piece;
        });
      });

      function rise(row) {
        if (reducedMotion) return;
        row.pieces.forEach((p) => {
          if (p.lines && p.lines.length) {
            gsap.killTweensOf(p.lines);
            gsap.fromTo(p.lines, { yPercent: 115 }, {
              yPercent: 0, duration: CAP_INDEX.riseDuration, ease: CAP_INDEX.riseEase, stagger: CAP_INDEX.riseStagger
            });
          } else if (!p.split) {
            // its own box is the mask: it slides up while the clip opens from the top
            gsap.killTweensOf(p.el);
            gsap.fromTo(p.el, { yPercent: 100, clipPath: "inset(0% 0% 100% 0%)" }, {
              yPercent: 0, clipPath: "inset(0% 0% 0% 0%)", duration: CAP_INDEX.riseDuration, ease: CAP_INDEX.riseEase,
              clearProps: "transform,clipPath"
            });
          }
        });
      }

      function settle(row) {
        row.pieces.forEach((p) => {
          if (p.lines) { gsap.killTweensOf(p.lines); gsap.set(p.lines, { clearProps: "transform" }); }
          gsap.killTweensOf(p.el);
          gsap.set(p.el, { clearProps: "transform,clipPath" });
        });
      }

      rows.forEach(({ tab, panel }, i) => {
        if (tab.tagName !== "BUTTON") {
          tab.setAttribute("role", "button");
          tab.setAttribute("tabindex", "0");
        } else if (!tab.hasAttribute("type")) tab.setAttribute("type", "button");
        if (!panel.id) panel.id = uid + i;
        tab.setAttribute("aria-controls", panel.id);
        panel.setAttribute("role", "region");
        // the panel is named by its row
        if (!tab.id) tab.id = uid + "tab-" + i;
        panel.setAttribute("aria-labelledby", tab.id);
      });

      // Phone: open/close by height. Desktop: CSS cross-fade, no inline height.
      function setOpen(row, open, animate) {
        const { tab, panel } = row;
        tab.setAttribute("aria-expanded", open ? "true" : "false");
        tab.setAttribute("data-state", open ? "active" : "inactive");
        panel.setAttribute("data-state", open ? "active" : "inactive");
        if (!phone) {
          gsap.killTweensOf(panel);
          gsap.set(panel, { clearProps: "height,overflow" });
          return;
        }
        gsap.killTweensOf(panel);
        if (!animate || reducedMotion) {
          gsap.set(panel, open ? { clearProps: "height,overflow" } : { height: 0, overflow: "hidden" });
          return;
        }
        if (open) {
          gsap.fromTo(panel, { height: panel.offsetHeight, overflow: "hidden" }, {
            height: "auto", duration: CAP_INDEX.openDuration, ease: CAP_INDEX.openEase,
            onComplete: () => gsap.set(panel, { clearProps: "height,overflow" })
          });
        } else {
          gsap.fromTo(panel, { height: panel.offsetHeight, overflow: "hidden" }, {
            height: 0, duration: CAP_INDEX.openDuration, ease: CAP_INDEX.openEase
          });
        }
      }

      function activate(i, opts) {
        opts = opts || {};
        if (i < -1 || i >= rows.length) return;
        if (opts.focus && i > -1) rows[i].tab.focus({ preventScroll: true });
        if (i === current) {
          // phone: tapping the open row closes it; desktop always keeps one open
          if (phone && opts.toggle) i = -1;
          else return;
        }
        current = i;
        rows.forEach((row, n) => setOpen(row, n === i, opts.animate !== false));
        rows.forEach((row, n) => { if (n !== i) settle(row); });
        if (i > -1 && opts.animate !== false) rise(rows[i]);
        root.setAttribute("data-cap-index-current", i);
      }

      function layout() {
        phone = phoneMQ.matches;
        root.setAttribute("data-cap-index-layout", phone ? "accordion" : "frame");
        // desktop can't show nothing: fall back to the first card
        if (!phone && current < 0) current = 0;
        rows.forEach((row, n) => setOpen(row, n === current, false));
      }

      const startItem = rows.findIndex((x) => x.item.hasAttribute("data-cap-index-start"));
      const startAttr = parseInt(root.getAttribute("data-cap-index-open"), 10);
      current = startItem > -1 ? startItem : (startAttr > 0 && startAttr <= rows.length ? startAttr - 1 : 0);
      layout();

      rows.forEach(({ tab }, i) => {
        tab.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "touch" || phone) return;
          activate(i);
        }, on);
        tab.addEventListener("click", (e) => {
          e.preventDefault();
          activate(i, { toggle: true });
        }, on);
        tab.addEventListener("keydown", (e) => {
          const last = rows.length - 1;
          let next = -1;
          if (e.key === "ArrowDown" || e.key === "ArrowRight") next = i === last ? 0 : i + 1;
          else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = i === 0 ? last : i - 1;
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = last;
          else if ((e.key === "Enter" || e.key === " ") && tab.tagName !== "BUTTON") {
            e.preventDefault();
            activate(i, { toggle: true });
            return;
          }
          if (next < 0) return;
          e.preventDefault();
          activate(next, { focus: true });
        }, on);
      });

      root.setAttribute("data-cap-index-ready", "");
      built.push({ root, rows, layout, list });
    });

    if (!built.length) return;
    const onMQ = () => built.forEach((b) => safe("cap index layout", b.layout));
    if (phoneMQ.addEventListener) phoneMQ.addEventListener("change", onMQ, on);
    else if (phoneMQ.addListener) {
      phoneMQ.addListener(onMQ);
      ac.signal.addEventListener("abort", () => phoneMQ.removeListener(onMQ));
    }

    cleanups.push(() => {
      ac.abort();
      built.forEach(({ root, rows, list }) => {
        list.style.removeProperty("--cap-index-rows");
        ["data-cap-index-ready", "data-cap-index-layout", "data-cap-index-current"].forEach((a) => root.removeAttribute(a));
        rows.forEach(({ tab, panel, pieces }) => {
          pieces.forEach((p) => { if (p.split) p.split.revert(); gsap.killTweensOf(p.el); gsap.set(p.el, { clearProps: "transform,clipPath" }); });
          gsap.killTweensOf(panel);
          gsap.set(panel, { clearProps: "height,overflow" });
          ["aria-expanded", "data-state"].forEach((a) => { tab.removeAttribute(a); panel.removeAttribute(a); });
        });
      });
    });
  }

  // -------------------------------------------------------------------
  // SCHEDULE CHART (v1.4.0, Home "How we work", Figma 352:5068)
  // Markup (built in the Designer, hard-coded rows):
  //   [data-schedule]                    the chart
  //     [data-schedule-axis]             the axis row (Kickoff, Closeout, plus marks)
  //     rows: a div (Project manager) or a link (a phase, to its service page), each
  //       holding a track (any element, position relative) > [data-schedule-bar]
  // Where a bar starts and ends is set in the Designer (left % and width % on the bar,
  // a combo class per phase), so the canvas shows the finished chart. The script reads
  // those numbers back and, while the chart scrolls through the screen, sweeps a
  // playhead from Kickoff to Closeout: each bar grows only while the playhead is inside
  // its span, with a grained heat spot at its tip. Scrubbed to scroll, so scrolling
  // back rewinds it. Hover heat on the linked rows is CSS (Global CSS section 17).
  // Reduced motion: no playhead, the bars just show complete.
  // TUNE: SCHEDULE.start / .end (ScrollTrigger positions).
  // -------------------------------------------------------------------

  const SCHEDULE = {
    start: "top 80%",     // playhead at Kickoff when the chart's top is 80% down the screen
    end: "bottom 60%"     // and at Closeout when the chart's bottom is 60% down
  };

  function initSchedule(container, cleanups) {
    container.querySelectorAll("[data-schedule]").forEach((chart) => {
      const bars = Array.from(chart.querySelectorAll("[data-schedule-bar]")).map((bar) => {
        const track = bar.parentElement;
        track.setAttribute("data-schedule-track", "");
        // Heat only on the phases (linked rows), not on the Project manager line
        let heat = null;
        if (bar.closest("a")) {
          heat = document.createElement("span");
          heat.setAttribute("data-schedule-heat", "");
          heat.setAttribute("aria-hidden", "true");
          track.appendChild(heat);
        }
        return { bar, track, heat, s: 0, e: 1, hot: false };
      });
      if (!bars.length) return;
      const axis = chart.querySelector("[data-schedule-axis]");
      const head = document.createElement("div");
      head.setAttribute("data-schedule-playhead", "");
      head.setAttribute("aria-hidden", "true");
      chart.appendChild(head);
      chart.setAttribute("data-schedule-ready", "");

      // Span of each bar as a share of its track, read from the Designer layout
      function measure() {
        bars.forEach((b) => {
          const w = b.track.clientWidth || 1;
          b.s = b.bar.offsetLeft / w;
          b.e = (b.bar.offsetLeft + b.bar.offsetWidth) / w;
          b.track.style.setProperty("--schedule-s", b.s.toFixed(4));
          b.track.style.setProperty("--schedule-e", b.e.toFixed(4));
        });
        // The playhead runs over the first bar's track, from the axis line to the chart bottom
        const c = chart.getBoundingClientRect();
        const t = bars[0].track.getBoundingClientRect();
        const top = axis ? axis.getBoundingClientRect().bottom - c.top : 0;
        head.style.left = (t.left - c.left) + "px";
        head.style.width = t.width + "px";
        head.style.top = top + "px";
      }

      function update(p) {
        chart.style.setProperty("--schedule-t", p.toFixed(4));
        chart.toggleAttribute("data-schedule-playing", p > 0 && p < 1);
        bars.forEach((b) => {
          const span = b.e - b.s || 1;
          const k = Math.min(1, Math.max(0, (p - b.s) / span));
          b.track.style.setProperty("--schedule-p", k.toFixed(4));
          const hot = !!b.heat && k > 0 && k < 1;
          if (hot !== b.hot) { b.hot = hot; b.track.toggleAttribute("data-schedule-hot", hot); }
        });
      }

      measure();
      if (reducedMotion) {
        bars.forEach((b) => b.track.style.setProperty("--schedule-p", "1"));
      } else {
        chart.setAttribute("data-schedule-draw", "");
        update(0);
        ScrollTrigger.create({
          trigger: chart,
          start: SCHEDULE.start,
          end: SCHEDULE.end,
          onRefresh: (self) => { measure(); update(self.progress); },
          onUpdate: (self) => update(self.progress)
        });
      }

      cleanups.push(() => {
        head.remove();
        bars.forEach((b) => {
          if (b.heat) b.heat.remove();
          ["data-schedule-track", "data-schedule-hot"].forEach((a) => b.track.removeAttribute(a));
          ["--schedule-s", "--schedule-e", "--schedule-p"].forEach((v) => b.track.style.removeProperty(v));
        });
        ["data-schedule-ready", "data-schedule-draw", "data-schedule-playing"].forEach((a) => chart.removeAttribute(a));
        chart.style.removeProperty("--schedule-t");
      });
    });
  }

  // -------------------------------------------------------------------
  // HOME HERO: 3D STEEL MARK (v0.9.0)
  // Source of truth for look and motion: claude/code/fabco-steel-mark-study.html
  // (Light background). The FabCo mark is extruded in Three.js, drawn in as a
  // CAD wireframe, filled as near-black steel, then turns toward the cursor.
  // Markup: one empty div[data-hero-mark] inside section[data-hero]. The script
  // fills it with the two grain layers and the canvas. Copy never waits on it:
  // Three.js loads only on pages that have the mark, after the page has painted.
  // Options on the div (all optional):
  //   data-hero-mark-grain="over"  grain on top of the mark too (default: under)
  //   data-hero-mark-grain-strength="0.6"
  // -------------------------------------------------------------------

  const THREE_SRC = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  const MARK = {
    depth: 0.30,       // extrusion depth, share of the mark's width
    bevel: 2.4,        // rounded edge that catches the highlights
    size: 0.25,        // fallbacks only: the Global CSS sets --hero-mark-size/-x/-y
    offsetX: 0.20,     // shift right, share of the hero's width
    offsetY: 0.06,     // shift up, share of the hero's height
    steel: 0x111111,   // light-background steel (study: one step lighter than dark)
    specular: 0x6a6a6a,
    reflectivity: 0.42,
    line: 0x161616,    // wireframe colour on light
    lineOpacity: 0.75,
    rough: 1.0,
    contrast: 1.0,
    heat: 0xf79520,    // colours here are fallbacks only: the Global CSS sets --hero-mark-steel/-shine/-lines/-heat/-core
    gold: 0xffb300,
    drawTime: 1.6,     // s, wireframe draw-in: every edge grows at once, start to end (v1.10.0)
    fillAt: 0.8,       // the steel fill starts at this share of drawTime (lines are ~99% drawn by then)
    fillTime: 0.9,     // s, steel fill
    turn: 0.35,        // rad toward the cursor
    grain: 0.6,        // 0.75 is the saved alternative
    narrow: 800,       // px: below this the mark is centred at 90% width
    // Glow reflection (v1.27.0): with a data-glow on the hero, the heat light under the mark
    // follows how thick the glow is beneath it, and drifts toward its hotter side, so the
    // orange on the bevels swells and moves with the flow. 0 = off.
    glowReflect: 0.8,  // how strongly the heat light follows the glow
    glowDrift: 0.6,    // how far it slides toward the glow's hotter side
    glowNeutral: 0.45, // glow thickness that gives the usual heat (0.9); thicker = brighter
    glowBounce: 0.6    // orange bounce on the faces (and bevels) that look down at the glow
  };
  const MARK_POLYS = [
    [[139, 0], [139, 29.46], [69.29, 69.69], [69.29, 120.18], [41.67, 104.23], [41.67, 85.63], [25.56, 94.93], [0, 80.17]],
    [[153.46, 35.81], [153.46, 65.27], [111.37, 89.57], [111.37, 144.48], [83.75, 128.53], [83.75, 76.06]]
  ];

  let threeLoading = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threeLoading) return threeLoading;
    threeLoading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = THREE_SRC;
      s.async = true;
      s.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error("Three.js missing")));
      s.onerror = () => { threeLoading = null; reject(new Error("Three.js failed to load")); };
      document.head.appendChild(s);
    });
    return threeLoading;
  }

  function webglOK() {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  }

  // Mid-grey noise tile (mean 128), so the overlay blend adds grit without
  // lightening the gradient. Never swap in an SVG feTurbulence grain: it
  // averages lighter than mid-grey and washes the gradient out.
  // mask (a base 0–255): the noise goes in the alpha, around that base, for a CSS mask.
  function grainTile(n, sd, mask) {
    const c = document.createElement("canvas");
    c.width = c.height = n;
    const g = c.getContext("2d");
    const im = g.createImageData(n, n);
    const d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      let v = 0;
      for (let k = 0; k < 4; k++) v += Math.random();
      v = (mask || 128) + (v - 2) * sd * 1.7;
      v = v < 0 ? 0 : v > 255 ? 255 : v;
      d[i] = d[i + 1] = d[i + 2] = mask ? 0 : v;
      d[i + 3] = mask ? v : 255;
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL();
  }

  function buildGrain(host, strength) {
    const fine = document.createElement("div");
    fine.setAttribute("data-hero-grain", "fine");
    fine.style.backgroundImage = "url(" + grainTile(256, 60 * strength) + ")";
    const coarse = document.createElement("div");
    coarse.setAttribute("data-hero-grain", "coarse");
    coarse.style.backgroundImage = "url(" + grainTile(128, 45 * strength) + ")";
    host.appendChild(fine);
    host.appendChild(coarse);
    return [fine, coarse];
  }

  // Steel surface: mill-scale mottling, grinder streaks, pits (specular + bump)
  function steelTexture(THREE) {
    const N = 1024;
    const c = document.createElement("canvas");
    c.width = c.height = N;
    const g = c.getContext("2d");
    const rnd = (a, b) => a + Math.random() * (b - a);
    g.fillStyle = "#808080";
    g.fillRect(0, 0, N, N);
    for (let i = 0; i < 260; i++) {
      const r = rnd(20, 140), x = rnd(0, N), y = rnd(0, N), v = Math.random() < 0.5 ? 0 : 255;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(" + v + "," + v + "," + v + "," + rnd(0.05, 0.16) + ")");
      gr.addColorStop(1, "rgba(" + v + "," + v + "," + v + ",0)");
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 1800; i++) {
      const x = rnd(-50, N), y = rnd(0, N), L = rnd(30, 260), a = rnd(-0.12, 0.12), v = Math.random() < 0.5 ? 40 : 220;
      g.strokeStyle = "rgba(" + v + "," + v + "," + v + "," + rnd(0.03, 0.12) + ")";
      g.lineWidth = rnd(0.5, 1.6);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
      g.stroke();
    }
    for (let i = 0; i < 9000; i++) {
      const v = Math.random() < 0.6 ? 20 : 235;
      g.fillStyle = "rgba(" + v + "," + v + "," + v + "," + rnd(0.15, 0.5) + ")";
      const r = rnd(0.4, 1.8);
      g.fillRect(rnd(0, N), rnd(0, N), r, r);
    }
    const im = g.getImageData(0, 0, N, N), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * 34;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / 70, 1 / 70);
    t.anisotropy = 8;
    return t;
  }

  // Painted studio cube the steel reflects: key softbox upper left, strip right,
  // orange floor glow, cool back fill
  // A colour from the Global CSS (--hero-mark-* on :root) as a number. A canvas
  // normalises any CSS colour to #rrggbb; anything it can't read uses the fallback.
  function cssHex(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    if (!v || !CSS.supports("color", v)) return fallback;
    const g = document.createElement("canvas").getContext("2d");
    g.fillStyle = v;
    return /^#[0-9a-f]{6}$/i.test(g.fillStyle) ? parseInt(g.fillStyle.slice(1), 16) : fallback;
  }
  function cssNumber(name, fallback) {
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  }

  function studioCube(THREE, heat) {
    const S = 256, k = MARK.contrast;
    const face = (paint) => {
      const c = document.createElement("canvas");
      c.width = c.height = S;
      const g = c.getContext("2d");
      g.fillStyle = "#000";
      g.fillRect(0, 0, S, S);
      paint(g);
      return c;
    };
    const soft = (g, x, y, rx, ry, col, a) => {
      g.save();
      g.translate(x * S, y * S);
      g.scale(rx, ry);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.5);
      gr.addColorStop(0, col.replace("A", a));
      gr.addColorStop(1, col.replace("A", 0));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(0, 0, S * 0.5, 0, 7);
      g.fill();
      g.restore();
    };
    const W = "rgba(255,255,255,A)", O = `rgba(${heat >> 16},${(heat >> 8) & 255},${heat & 255},A)`, C = "rgba(150,165,180,A)";
    const px = face((g) => { soft(g, 0.5, 0.4, 0.18, 0.9, W, 0.95 * k); });
    const nx = face((g) => { soft(g, 0.45, 0.45, 0.7, 0.8, W, 0.55 * k); soft(g, 0.5, 0.85, 0.9, 0.3, O, 0.5); });
    const py = face((g) => { soft(g, 0.35, 0.6, 0.9, 0.6, W, 0.9 * k); });
    const ny = face((g) => { soft(g, 0.5, 0.5, 1.1, 1.1, O, 0.8); });
    const pz = face((g) => { soft(g, 0.3, 0.2, 0.6, 0.3, W, 0.25 * k); soft(g, 0.5, 1, 0.9, 0.35, O, 0.45); });
    const nz = face((g) => { soft(g, 0.7, 0.5, 0.5, 0.8, C, 0.3); });
    const t = new THREE.CubeTexture([px, nx, py, ny, pz, nz]);
    t.needsUpdate = true;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Builds the scene once Three.js is there. Returns destroy().
  function buildHeroMark(THREE, hero, host, canvas, opts) {
    const reduce = opts.reduce;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(34, 1, 10, 5000);
    cam.position.set(0, 0, 900);

    const W = 153.46, H = 144.48, D = W * MARK.depth;
    const group = new THREE.Group();
    scene.add(group);
    const shapes = MARK_POLYS.map((p) => {
      const s = new THREE.Shape();
      p.forEach(([x, y], i) => (i ? s.lineTo(x - W / 2, H / 2 - y) : s.moveTo(x - W / 2, H / 2 - y)));
      s.closePath();
      return s;
    });
    const solidGeo = new THREE.ExtrudeGeometry(shapes, {
      depth: D, bevelEnabled: true, bevelThickness: MARK.bevel, bevelSize: MARK.bevel, bevelSegments: 5, curveSegments: 1
    });
    solidGeo.translate(0, 0, -D / 2);
    const edgeSrc = new THREE.ExtrudeGeometry(shapes, { depth: D, bevelEnabled: false });
    edgeSrc.translate(0, 0, -D / 2);
    const edgeGeo = new THREE.EdgesGeometry(edgeSrc, 15);
    edgeSrc.dispose();

    const tex = steelTexture(THREE);
    const heat = cssHex("--hero-mark-heat", MARK.heat);
    const lineOpacity = Math.min(1, Math.max(0, cssNumber("--hero-mark-lines-opacity", MARK.lineOpacity)));
    const env = studioCube(THREE, heat);
    const steel = new THREE.MeshPhongMaterial({
      color: cssHex("--hero-mark-steel", MARK.steel), specular: cssHex("--hero-mark-shine", MARK.specular), shininess: 60,
      specularMap: tex, bumpMap: tex, bumpScale: 0.08 * MARK.rough,
      envMap: env, combine: THREE.AddOperation, reflectivity: MARK.reflectivity,
      transparent: true, opacity: reduce ? 1 : 0
    });
    // Intro light sweep (v1.11.0): a soft band of white added on top of the steel, measured
    // in screen space across the mark, so it crosses every face like a passing light.
    // uSweep is the band's position in mark radii from its centre (-1.3 = off the near side).
    const sweepU = {
      uSweep: { value: -9 },
      uSweepCenter: { value: new THREE.Vector2() },
      uSweepRadius: { value: 1 },
      uSweepDir: { value: new THREE.Vector2(1, 0) },
      uSweepWidth: { value: INTRO.sweepWidth },
      uSweepStrength: { value: INTRO.sweepStrength },
      uSweepEcho: { value: INTRO.sweepEcho },
      // Glow bounce (v1.27.1): light from the glow below reflected by downward faces
      uGlow: { value: 0 },
      uGlowDir: { value: new THREE.Vector3(0, -1, 0.2).normalize() },
      uGlowCol: { value: new THREE.Color(heat).convertSRGBToLinear() }
    };
    {
      const a = THREE.MathUtils.degToRad(90 - INTRO.sweepAngle); // the band's normal, left to right
      sweepU.uSweepDir.value.set(Math.cos(a), -Math.sin(a));
    }
    steel.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, sweepU);
      shader.fragmentShader = shader.fragmentShader
        .replace("void main() {", `uniform float uSweep, uSweepRadius, uSweepWidth, uSweepStrength, uSweepEcho, uGlow;
uniform vec2 uSweepCenter, uSweepDir;
uniform vec3 uGlowDir, uGlowCol;
void main() {`)
        .replace("#include <envmap_fragment>", `#include <envmap_fragment>
  {
    float s = dot(-vViewPosition.xy - uSweepCenter, uSweepDir) / uSweepRadius;
    float w = max(uSweepWidth, 0.001);
    float d1 = (s - uSweep) / w;
    float d2 = (s - uSweep + 3.2 * w) / (w * 0.7);
    float band = exp(-d1 * d1) + 0.22 * exp(-d1 * d1 / 16.0) + uSweepEcho * exp(-d2 * d2);
    float facing = 0.55 + 0.45 * max(dot(normal, normalize(vec3(-0.35, 0.5, 1.0))), 0.0);
    outgoingLight += vec3(0.93, 0.96, 1.0) * band * facing * uSweepStrength;
  }
  if (uGlow > 0.0) {
    float down = max(dot(normal, uGlowDir), 0.0);
    // only faces that look almost straight at the glow (the undersides and their bevels):
    // the steel is near black, so even a little added light reads strongly
    outgoingLight += uGlowCol * uGlow * 0.8 * pow(down, 6.0);
  }`);
    };
    const solid = new THREE.Mesh(solidGeo, steel);
    group.add(solid);
    const lineMat = new THREE.LineBasicMaterial({ color: cssHex("--hero-mark-lines", MARK.line), transparent: true, opacity: lineOpacity });
    const lines = new THREE.LineSegments(edgeGeo, lineMat);
    group.add(lines);
    // Draw-in (v1.10.0): every edge grows from its first point to its second at the
    // same time, instead of edges appearing one after another. The full positions are
    // kept; each frame moves every segment's end point along its edge.
    const edgePos = edgeGeo.attributes.position;
    const edgeFull = edgePos.array.slice();
    let drawn = 1; // the buffer starts fully drawn
    function growLines(p) {
      if (p === drawn) return;
      drawn = p;
      const a = edgePos.array;
      for (let i = 0; i < a.length; i += 6) {
        a[i + 3] = edgeFull[i] + (edgeFull[i + 3] - edgeFull[i]) * p;
        a[i + 4] = edgeFull[i + 1] + (edgeFull[i + 4] - edgeFull[i + 1]) * p;
        a[i + 5] = edgeFull[i + 2] + (edgeFull[i + 5] - edgeFull[i + 2]) * p;
      }
      edgePos.needsUpdate = true;
    }

    // Close point lights: highlights travel across the faces as it turns
    const hemi = new THREE.HemisphereLight(0x8a9098, 0x0a0a0a, 0.12);
    scene.add(hemi);
    const points = [];
    const addPoint = (col, inten, rel) => {
      const p = new THREE.PointLight(col, inten, 1600, 1.6);
      p.userData.rel = rel;
      scene.add(p);
      points.push(p);
      return p;
    };
    addPoint(0xffffff, 1.0 * MARK.contrast, [-0.55, 0.75, 0.55]); // key, upper left, in front
    addPoint(0xffffff, 0.7 * MARK.contrast, [0.75, 0.35, 0.25]);  // strip, right
    const heatLight = addPoint(heat, 0.9, [0.05, -0.9, -0.25]); // heat from below
    const coreLight = addPoint(cssHex("--hero-mark-core", MARK.gold), 0.2, [0.7, -0.6, -0.6]); // hot core, lower right, behind
    const rim = new THREE.DirectionalLight(0xdfe6ee, 0.35 * MARK.contrast);
    rim.position.set(420, 260, -320);
    scene.add(rim);

    const base = { x: 0.38, y: -0.78 };
    group.rotation.set(base.x, base.y, 0);

    let w = 0, h = 0;
    function fit() {
      w = host.clientWidth;
      h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      const visW = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z * cam.aspect;
      const visH = visW / cam.aspect;
      // Size and position come from the Global CSS (--hero-mark-*); these are fallbacks
      const narrow = w < MARK.narrow;
      const cs = getComputedStyle(host);
      const cssNum = (name, fallback) => {
        const v = parseFloat(cs.getPropertyValue(name));
        return Number.isFinite(v) ? v : fallback;
      };
      const size = cssNum("--hero-mark-size", narrow ? 0.9 : MARK.size);
      const offX = cssNum("--hero-mark-x", narrow ? 0 : MARK.offsetX);
      const offY = cssNum("--hero-mark-y", narrow ? 0.12 : MARK.offsetY);
      group.scale.setScalar((visW * size) / W);
      group.position.set(visW * offX, visH * offY, 0);
      sweepU.uSweepCenter.value.set(group.position.x, group.position.y);
      sweepU.uSweepRadius.value = (Math.hypot(W, H) / 2) * group.scale.x;
      points.forEach((p) => {
        const [x, y, z] = p.userData.rel;
        p.position.set(group.position.x + x * 520 * 1.1, group.position.y + y * 520, z * 520 * 1.6);
      });
      heatX = heatLight.position.x;
      // Glow probes: under the mark, and to its left and right, in hero pixels
      const v = group.position.clone().project(cam);
      const hr = hero.getBoundingClientRect(), mr = host.getBoundingClientRect();
      const mx = mr.left - hr.left + (v.x + 1) * 0.5 * w, my = mr.top - hr.top + (1 - v.y) * 0.5 * h;
      const ms = w * size;
      glowPts[0].x = mx; glowPts[0].y = my + ms * 0.35;
      glowPts[1].x = mx - ms * 0.45; glowPts[1].y = my + ms * 0.25;
      glowPts[2].x = mx + ms * 0.45; glowPts[2].y = my + ms * 0.25;
      glowLinked = null; // hand the new points over on the next frame
      if (!running) renderer.render(scene, cam); // keep a still frame correct
    }

    // Staging tuning (?glow=...tune): a handle for checking the lights from the console
    try {
      if ((sessionStorage.getItem("fabcoGlow") || "").includes("tune")) window.__fabcoHeroDebug = { heatLight, coreLight, sweepU, MARK, scene, steel };
    } catch (e) {}
    // Glow reflection state (see MARK.glowReflect)
    let heatX = 0, glowLinked = null, gC = MARK.glowNeutral, gD = 0;
    const glowPts = [{ x: 0, y: 0, v: 0 }, { x: 0, y: 0, v: 0 }, { x: 0, y: 0, v: 0 }];
    function followGlow() {
      const g = hero.__fabcoGlow;
      if (!g || !MARK.glowReflect) return;
      if (glowLinked !== g) {
        g.probe(glowPts);
        glowLinked = g;
      }
      const pres = g.presence();
      gC += (glowPts[0].v - gC) * 0.06;
      gD += (glowPts[2].v - glowPts[1].v - gD) * 0.04;
      const k = 1 + pres * MARK.glowReflect * (gC - MARK.glowNeutral);
      heatLight.intensity = 0.9 * Math.min(1.6, Math.max(0.35, k));
      coreLight.intensity = 0.2 * Math.max(0.5, 1 + pres * 0.8 * (gC - MARK.glowNeutral));
      heatLight.position.x = heatX + pres * gD * MARK.glowDrift * 520;
      // The bounce lives in view space: rotate "down at the glow" by nothing (the camera
      // looks straight on), lean it toward the hotter side
      sweepU.uGlow.value = pres * MARK.glowBounce * Math.min(1, gC * 1.4);
      sweepU.uGlowDir.value.set(gD * 0.8, -1, 0.3).normalize();
    }

    // Pointer: a fine pointer turns the mark; touch gets the idle sway only
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const onPointer = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (finePointer && !reduce) window.addEventListener("pointermove", onPointer, { passive: true });

    const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3));
    let t0 = performance.now() + (opts.delay || 0) * 1000;
    let raf = 0, running = false, onScreen = true, done = false;

    function frame(now) {
      raf = 0;
      if (done) return;
      const t = (now - t0) / 1000;
      const draw = reduce ? 1 : ease(t / MARK.drawTime);
      const fillStart = MARK.drawTime * MARK.fillAt;
      const fill = reduce ? 1 : ease((t - fillStart) / MARK.fillTime);
      growLines(draw);
      // v1.5.0 fix: a mesh at opacity 0 still writes depth, which hid the wireframe draw-in
      solid.visible = fill > 0;
      steel.opacity = fill;
      // Light sweep: one pass across the mark as the fill lands (eased in and out)
      const st = reduce ? 1 : (t - (fillStart + MARK.fillTime * INTRO.sweepAt)) / INTRO.sweepTime;
      const se = st <= 0 ? 0 : st >= 1 ? 1 : st < 0.5 ? 2 * st * st : 1 - Math.pow(-2 * st + 2, 2) / 2;
      const sweepRun = 2.6 + 3.2 * INTRO.sweepWidth;
      sweepU.uSweep.value = st <= 0 || st >= 1 ? -9 : -1.3 + sweepRun * se;
      lineMat.opacity = lineOpacity * (1 - fill * 0.85);
      cx += (tx - cx) * 0.04;
      cy += (ty - cy) * 0.04;
      const idle = reduce ? 0 : Math.sin(now / 2600) * 0.06;
      group.rotation.y = base.y + cx * MARK.turn + idle;
      group.rotation.x = base.x + cy * MARK.turn * 0.5;
      followGlow();
      renderer.render(scene, cam);
      if (running) raf = requestAnimationFrame(frame);
    }
    function start() {
      if (running || reduce || done) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
    const sync = () => (onScreen && !document.hidden ? start() : stop());

    const ro = new ResizeObserver(fit);
    ro.observe(host);
    fit();

    const io = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    });
    io.observe(hero);
    document.addEventListener("visibilitychange", sync);

    if (reduce) renderer.render(scene, cam); // one finished, still frame
    else sync();
    hero.setAttribute("data-hero-mark-ready", "");

    return function destroy() {
      done = true;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onPointer);
      solidGeo.dispose();
      edgeGeo.dispose();
      steel.dispose();
      lineMat.dispose();
      tex.dispose();
      env.dispose();
      renderer.dispose();
      if (renderer.forceContextLoss) renderer.forceContextLoss();
      hero.removeAttribute("data-hero-mark-ready");
    };
  }

  function initHeroMark(container, opts, cleanups) {
    const host = container.querySelector("[data-hero-mark]");
    if (!host) return;
    const hero = host.closest("[data-hero]") || host.parentElement;
    let destroyed = false;
    let destroyScene = null;

    // Grain first: it's cheap and part of the background either way
    host.textContent = "";
    const strength = parseFloat(host.getAttribute("data-hero-mark-grain-strength")) || MARK.grain;
    const grain = buildGrain(host, strength);
    const canvas = document.createElement("canvas");
    canvas.setAttribute("data-hero-mark-canvas", "");
    if (host.getAttribute("data-hero-mark-grain") === "over") host.insertBefore(canvas, grain[0]);
    else host.appendChild(canvas);

    cleanups.push(() => {
      destroyed = true;
      if (destroyScene) destroyScene();
      host.textContent = "";
    });

    // No WebGL (or Three.js failed): swap the canvas for the pre-rendered PNG of the
    // mark when the Designer set data-hero-mark-fallback="<image URL>"; else grain only.
    const fallback = () => {
      const src = host.getAttribute("data-hero-mark-fallback");
      if (!src || !canvas.isConnected) { canvas.remove(); return; }
      const img = new Image();
      img.alt = "";
      img.decoding = "async";
      img.setAttribute("data-hero-mark-fallback-img", "");
      img.src = src;
      canvas.replaceWith(img);
    };

    if (!webglOK()) { fallback(); return; }

    // Wait for the copy to paint, then load Three.js (cached after the first page)
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
    const go = () => {
      if (destroyed) return;
      loadThree()
        .then((THREE) => {
          if (destroyed) return;
          destroyScene = buildHeroMark(THREE, hero, host, canvas, {
            reduce: reducedMotion,
            delay: Math.max(0, (opts.delay || 0) - 0.3)
          });
        })
        .catch((err) => { console.warn("[FabCo] Hero mark:", err); if (!destroyed) fallback(); });
    };
    requestAnimationFrame(() => requestAnimationFrame(() => idle(go, { timeout: 800 })));
  }

  // opts.delay: seconds until the page is visible (1.45 after a transition, 0.1 on
  // first load). The hero mark starts its draw-in as the transition panel clears.
  // Returns { ready, kill }. ready() runs once the page is at the top and measured
  // (end of once() on first load, afterEnter on a page change).
  // -------------------------------------------------------------------
  // PROJECT FILTER (v1.18.0): market + service chips and load more on /projects.
  // Markup: see Global CSS section 23. Values are matched by text (the chip's text
  // against the card's [data-filter-field] text), so new Markets or Services in the
  // CMS work without code. The choice is kept in the URL (?market=…&service=…) so a
  // filtered list can be shared and Back returns to it. Runs under reduced motion
  // too (it is content); only the fade-in is skipped there.
  // -------------------------------------------------------------------

  const PROJECT_FILTER = {
    pageSize: 6,          // cards shown at first and added per "Load more" (data-filter-page-size overrides)
    fadeY: 1.5,           // em, cards rise this far as they appear
    fadeStagger: 0.06
  };

  function initProjectFilter(container, cleanups) {
    const roots = container.querySelectorAll("[data-proj-filter]");
    if (!roots.length) return;
    const ac = new AbortController();
    const norm = (t) => (t || "").replace(/\s+/g, " ").trim().toLowerCase();
    const slug = (t) => norm(t).replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    roots.forEach((root) => {
      const items = [...root.querySelectorAll("[data-filter-item]")];
      if (!items.length) return;
      const pageSize = parseInt(root.getAttribute("data-filter-page-size"), 10) || PROJECT_FILTER.pageSize;
      const countEl = root.querySelector("[data-filter-count]");
      const emptyEl = root.querySelector("[data-filter-empty]");
      const moreBtn = root.querySelector("[data-filter-more]");

      // What each card carries, read once
      const data = items.map((el) => ({
        el,
        box: el.closest(".w-dyn-item") || el,
        market: [...el.querySelectorAll('[data-filter-field="market"]')].map((f) => norm(f.textContent)),
        service: [...el.querySelectorAll('[data-filter-field="service"]')].map((f) => norm(f.textContent))
      }));

      // Groups and their chips; a chip's value is data-filter-value or its own text
      const groups = [...root.querySelectorAll("[data-filter-group]")].map((g) => {
        const key = g.getAttribute("data-filter-group");
        const chips = [...g.querySelectorAll("button, [data-filter-value]")].filter((c, i, all) => all.indexOf(c) === i);
        chips.forEach((c) => {
          const v = c.getAttribute("data-filter-value");
          c.__value = v ? norm(v) : norm(c.textContent);
          if (c.tagName !== "BUTTON") { c.setAttribute("role", "button"); c.tabIndex = 0; }
        });
        return { key, chips };
      });

      const state = {};
      groups.forEach((g) => { state[g.key] = "all"; });
      let shown = pageSize;

      // Start from the URL if it names a chip that exists
      const params = new URLSearchParams(location.search);
      groups.forEach((g) => {
        const want = params.get(g.key);
        if (!want) return;
        const hit = g.chips.find((c) => slug(c.__value) === want);
        if (hit) state[g.key] = hit.__value;
      });

      const matches = (d) => groups.every((g) => {
        const v = state[g.key];
        return v === "all" || (d[g.key] || []).includes(v);
      });

      function writeUrl() {
        const url = new URL(location.href);
        groups.forEach((g) => {
          if (state[g.key] === "all") url.searchParams.delete(g.key);
          else url.searchParams.set(g.key, slug(state[g.key]));
        });
        history.replaceState(history.state, "", url.pathname + url.search + url.hash);
      }

      function render(animateFrom) {
        groups.forEach((g) => g.chips.forEach((c) => c.setAttribute("aria-pressed", String(c.__value === state[g.key]))));
        const hits = data.filter(matches);
        const appearing = [];
        data.forEach((d) => {
          const i = hits.indexOf(d);
          const visible = i !== -1 && i < shown;
          const wasHidden = d.box.hasAttribute("data-filter-item-hidden");
          if (visible) {
            d.box.removeAttribute("data-filter-item-hidden");
            if (wasHidden || (animateFrom !== undefined && i >= animateFrom)) appearing.push(d.box);
          } else {
            d.box.setAttribute("data-filter-item-hidden", "");
          }
        });
        if (countEl) countEl.textContent = "Showing " + hits.length + (hits.length === 1 ? " project" : " projects");
        if (emptyEl) emptyEl.hidden = hits.length > 0;
        if (moreBtn) moreBtn.hidden = hits.length <= shown;
        if (animateFrom !== undefined && appearing.length && !reducedMotion) {
          gsap.fromTo(appearing,
            { autoAlpha: 0, y: PROJECT_FILTER.fadeY + "em" },
            { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: PROJECT_FILTER.fadeStagger, overwrite: true, clearProps: "transform,opacity,visibility" });
        }
      }

      function choose(chip) {
        const g = groups.find((x) => x.chips.includes(chip));
        if (!g || state[g.key] === chip.__value) return;
        state[g.key] = chip.__value;
        shown = pageSize;
        writeUrl();
        render(0);
      }

      root.addEventListener("click", (e) => {
        const more = e.target.closest("[data-filter-more]");
        if (more && root.contains(more)) {
          const from = shown;
          shown += pageSize;
          render(from);
          return;
        }
        const chip = e.target.closest("button, [data-filter-value]");
        if (chip && chip.__value !== undefined) choose(chip);
      }, { signal: ac.signal });
      root.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const chip = e.target.closest('[role="button"]');
        if (chip && chip.__value !== undefined) { e.preventDefault(); choose(chip); }
      }, { signal: ac.signal });

      render();
    });

    cleanups.push(() => ac.abort());
  }

  function initPage(container, opts) {
    opts = opts || {};
    const cleanups = [];
    const readies = []; // run in ready(), once the page is at the top and measured
    let armReveals = null;
    const ctx = gsap.context(() => {
      initNavTheme(container);
      safe("hero mark", () => initHeroMark(container, opts, cleanups));
      // Tabs are content, not decoration: they run under reduced motion too
      safe("logo tabs", () => initLogoTabs(container, cleanups));
      // The index is content, not decoration: it runs under reduced motion too (instant swaps)
      safe("capabilities index", () => initCapIndex(container, cleanups));
      // Runs under reduced motion too: it draws one still frame
      safe("gradients", () => initGradients(container, cleanups));
      // Header glow (v1.23.0): one still frame under reduced motion
      safe("header glow", () => initGlows(container, opts, cleanups));
      // Runs under reduced motion too: it shows the bars complete, with no playhead
      safe("schedule", () => initSchedule(container, cleanups));
      // Content, not decoration: the Projects filter runs under reduced motion too
      safe("project filter", () => initProjectFilter(container, cleanups));
      if (reducedMotion) {
        // Nothing is hidden under reduced motion (CSS), but mark them set up anyway
        container.querySelectorAll("[data-reveal]").forEach((el) => el.setAttribute("data-reveal-ready", ""));
        return;
      }
      safe("footer parallax", () => initFooterParallax(container));
      safe("parallax", () => initParallax(container, cleanups));
      armReveals = safe("reveals", () => initReveals(container, opts, cleanups));
      safe("card arrows", () => initCardArrows(container, cleanups));
    }, container);

    let isReady = false;
    return {
      ready() {
        if (isReady) return;
        isReady = true;
        // ctx.add keeps the new ScrollTriggers in this page's context, so kill() reverts them
        if (armReveals) ctx.add(armReveals);
        readies.forEach((fn) => safe("page ready step", fn));
      },
      kill() {
        ctx.revert();
        cleanups.forEach((fn) => safe("cleanup", fn));
        navThemeSections = navThemeSections.filter((el) => el.isConnected);
      }
    };
  }

  function killPage(page) {
    if (page) safe("kill page", () => page.kill());
  }

  // -------------------------------------------------------------------
  // HEAD + SEO SYNC on every swap: title, description, canonical, og tags,
  // html lang, Webflow page id. Every page is still a full server-rendered page.
  // -------------------------------------------------------------------

  function syncHead() {
    if (!nextDoc) return;
    if (nextDoc.title) document.title = nextDoc.title;

    const lang = nextDoc.documentElement.getAttribute("lang");
    if (lang) document.documentElement.setAttribute("lang", lang);

    const wfPage = nextDoc.documentElement.getAttribute("data-wf-page");
    if (wfPage) document.documentElement.setAttribute("data-wf-page", wfPage);

    const selectors = [
      'meta[name="description"]',
      'meta[property="og:title"]',
      'meta[property="og:description"]',
      'meta[property="og:image"]',
      'meta[property="og:url"]',
      'meta[name="twitter:title"]',
      'meta[name="twitter:description"]',
      'meta[name="twitter:image"]',
      'meta[name="robots"]',
      'link[rel="canonical"]'
    ];
    selectors.forEach((sel) => {
      const incoming = nextDoc.head.querySelector(sel);
      const existing = document.head.querySelector(sel);
      if (incoming && existing) existing.replaceWith(incoming.cloneNode(true));
      else if (incoming) document.head.appendChild(incoming.cloneNode(true));
      else if (existing) existing.remove();
    });
  }

  function reinitWebflow() {
    const wf = window.Webflow;
    if (!wf) return;
    try {
      wf.destroy();
      wf.ready();
      const ix2 = wf.require && wf.require("ix2");
      if (ix2) ix2.init();
    } catch (err) {
      console.warn("[FabCo] Webflow re-init failed:", err);
    }
  }

  // Screen readers: land on the new page's H1
  function focusNewPage(container) {
    const target = container.querySelector("h1") || container;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }

  function trackPageview() {
    // Fill in once analytics is chosen. GA4 with enhanced measurement already
    // counts history changes, so a manual event there would double count.
  }

  // -------------------------------------------------------------------
  // TRANSITIONS (Joseph's chosen Osmo panel transition)
  // The panel sits below the viewport (top: 100%), slides up over the page
  // with the next page's name, then carries on off the top.
  // -------------------------------------------------------------------

  function transitionParts() {
    const wrap = document.querySelector("[data-transition-wrap]");
    if (!wrap) return null;
    return {
      wrap,
      panel: wrap.querySelector("[data-transition-panel]"),
      label: wrap.querySelector("[data-transition-label]"),
      labelText: wrap.querySelector("[data-transition-label-text]")
    };
  }

  // ===== TRANSITION GRID (v1.13.0): the Full CTA's grid around the transition logo =====
  // Built from the same Webflow classes as the CTA (.grid-frame, .grid-line,
  // .corner-icon-cta), so Designer changes to those classes show here too. Color and
  // spacing: Global CSS section 20. If [data-transition-label] already holds an element
  // with data-transition-grid (built in the Designer), the script uses that instead.
  const TRANSITION_GRID = {
    linesAt: 0.4,        // seconds after the panel starts rising (it covers the screen at 0.8)
    linesTime: 1.1,      // each line grows out from the logo to the panel edges
    linesEase: "expo.out",
    plusAt: 0.65,        // plus marks turn in at the four corners
    plusTime: 0.8,
    plusEase: "expo.out"
  };
  const PLUS_SVG = '<svg width="100%" height="100%" viewBox="0 0 11 11" fill="none" aria-hidden="true"><rect y="5" width="11" height="1" fill="currentColor"/><rect x="5" width="1" height="11" fill="currentColor"/></svg>';

  function transitionGrid(t) {
    if (!t.label) return null;
    let frame = t.label.querySelector("[data-transition-grid]");
    if (!frame) {
      frame = document.createElement("div");
      frame.className = "grid-frame";
      frame.setAttribute("data-transition-grid", "");
      frame.setAttribute("aria-hidden", "true");
      ["is-top", "is-bottom", "is-left", "is-right"].forEach((side) => {
        const line = document.createElement("div");
        line.className = "grid-line " + side;
        frame.appendChild(line);
      });
      ["is-top-left", "is-top-right", "is-bottom-left", "is-bottom-right"].forEach((corner) => {
        const plus = document.createElement("div");
        plus.className = "corner-icon-cta " + corner;
        plus.innerHTML = PLUS_SVG;
        frame.appendChild(plus);
      });
      t.label.appendChild(frame);
    }
    return {
      across: frame.querySelectorAll(".grid-line.is-top, .grid-line.is-bottom"),
      down: frame.querySelectorAll(".grid-line.is-left, .grid-line.is-right"),
      plus: frame.querySelectorAll(".corner-icon-cta")
    };
  }

  function resetPage(container) {
    window.scrollTo(0, 0);
    gsap.set(container, { clearProps: "position,top,left,right,transform,y" });
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.resize();
      lenis.start();
    }
  }

  function runPageLeaveAnimation(current, next) {
    const t = transitionParts();
    const tl = gsap.timeline({ onComplete: () => current.remove() });

    if (reducedMotion || !t || !t.panel) {
      return tl.set(current, { autoAlpha: 0 });
    }

    if (t.labelText) t.labelText.textContent = next.getAttribute("data-page-name") || "FabCo";

    tl.set(t.panel, { autoAlpha: 1 }, 0);
    tl.set(next, { autoAlpha: 0 }, 0);
    tl.fromTo(t.panel, { yPercent: 0 }, { yPercent: -100, duration: 0.8 }, 0);
    if (t.label) tl.fromTo(t.label, { autoAlpha: 0 }, { autoAlpha: 1 }, "<+=0.2");
    const grid = safe("transition grid", () => transitionGrid(t));
    if (grid) {
      const G = TRANSITION_GRID;
      tl.fromTo(grid.across, { scaleX: 0 }, { scaleX: 1, duration: G.linesTime, ease: G.linesEase }, G.linesAt);
      tl.fromTo(grid.down, { scaleY: 0 }, { scaleY: 1, duration: G.linesTime, ease: G.linesEase }, G.linesAt);
      tl.fromTo(grid.plus, { autoAlpha: 0, rotate: -90, scale: 0.4 }, {
        autoAlpha: 1, rotate: 0, scale: 1, duration: G.plusTime, ease: G.plusEase
      }, G.plusAt);
    }
    tl.fromTo(current, { y: "0vh" }, { y: "-15vh", duration: 0.8 }, 0);

    return tl; // added: the boilerplate returns its timeline so Barba waits for the leave
  }

  function runPageEnterAnimation(next) {
    const t = transitionParts();
    const tl = gsap.timeline();

    if (reducedMotion || !t || !t.panel) {
      tl.set(next, { autoAlpha: 1 });
      tl.add("pageReady");
      tl.call(resetPage, [next], "pageReady");
      return new Promise((resolve) => tl.call(resolve, null, "pageReady"));
    }

    tl.add("startEnter", 1.25);
    tl.set(next, { autoAlpha: 1 }, "startEnter");
    tl.fromTo(t.panel, { yPercent: -100 }, {
      yPercent: -200,
      duration: 1,
      overwrite: "auto",
      immediateRender: false
    }, "startEnter");
    tl.set(t.panel, { autoAlpha: 0 }, ">");
    if (t.label) {
      tl.fromTo(t.label, { autoAlpha: 1 }, {
        autoAlpha: 0,
        duration: 0.4,
        overwrite: "auto",
        immediateRender: false
      }, "startEnter+=0.1");
    }
    tl.from(next, { y: "15vh", duration: 1 }, "startEnter");

    tl.add("pageReady");
    tl.call(resetPage, [next], "pageReady");
    return new Promise((resolve) => tl.call(resolve, null, "pageReady"));
  }

  // -------------------------------------------------------------------
  // BARBA HOOKS (real page changes only; first load is handled by once())
  // -------------------------------------------------------------------

  function isPageChange(data) {
    return !!(data && data.current && data.current.container && data.next && data.current.container !== data.next.container);
  }

  barba.hooks.before((data) => {
    if (!isPageChange(data)) return;
    if (nav) nav.close(false);
    transitioning = true;
    leaveNavTheme = getNavTheme();
    enterNavTheme = leaveNavTheme;
    gsap.ticker.add(trackTransitionNav);
  });

  barba.hooks.beforeEnter((data) => {
    if (!isPageChange(data)) return;
    const next = data.next.container;
    nextDoc = new DOMParser().parseFromString(data.next.html, "text/html");

    // Pin the incoming page on top while the old one leaves
    gsap.set(next, { position: "fixed", top: 0, left: 0, right: 0 });
    // The blob bloom (Global CSS section 18) waits for the panel to start clearing
    next.style.setProperty("--fabco-intro-delay", "1.25s");
    if (lenis) lenis.stop();

    syncHead();
    applyThemeFrom(next);
    enterNavTheme = safe("predict nav theme", () => predictNavTheme(next)) || baseNavTheme;

    leavingPage = currentPage;
    // The panel starts clearing 1.25s into the enter animation (see runPageEnterAnimation)
    currentPage = safe("init page (transition)", () => initPage(next, { delay: 1.45 }));
  });

  barba.hooks.enter((data) => {
    if (!isPageChange(data)) return;
    syncNavState();
  });

  barba.hooks.afterLeave((data) => {
    if (!isPageChange(data)) return;
    killPage(leavingPage);
    leavingPage = null;
  });

  // v1.17.1: re-measure scroll triggers when the page's height changes after they were
  // armed: a web font (Adobe Fonts) that finishes after the 1 s wait, or images loading,
  // pushed content down and left reveals firing late (About header cards, Joseph).
  // Skipped while a page change runs; afterEnter refreshes then anyway.
  let pageChanging = false;
  barba.hooks.before(() => { pageChanging = true; });
  barba.hooks.after(() => { pageChanging = false; });
  let refreshTimer = 0, lastHeight = 0;
  function refreshSoon() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      if (pageChanging) return;
      if (lenis) lenis.resize();
      ScrollTrigger.refresh();
    }, 150);
  }
  safe("refresh on height change", () => {
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        const h = document.body.scrollHeight;
        if (Math.abs(h - lastHeight) > 2) { lastHeight = h; refreshSoon(); }
      }).observe(document.body);
    }
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", refreshSoon);
    window.addEventListener("load", refreshSoon);
  });

  barba.hooks.afterEnter((data) => {
    if (!isPageChange(data)) return;
    reinitWebflow();
    if (lenis) lenis.resize();
    ScrollTrigger.refresh();
    if (currentPage) safe("page ready", () => currentPage.ready());
    stopTransitionNav();
    safe("focus", () => focusNewPage(data.next.container));
    trackPageview();
    nextDoc = null;
  });

  // -------------------------------------------------------------------
  // INIT
  // -------------------------------------------------------------------

  // Nav theme for the first paint, right away (not after the font wait in once()).
  // Fades stay off (CSS) until data-nav-ready, so the first state never animates.
  safe("first nav theme", () => {
    const firstContainer = document.querySelector('[data-barba="container"]');
    if (firstContainer) {
      applyThemeFrom(firstContainer);
      initNavTheme(firstContainer);
      updateNavTheme();
    }
  });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const navEl = document.querySelector("[data-twostep-nav]");
    if (navEl) navEl.setAttribute("data-nav-ready", "");
  }));

  barba.init({
    debug: false, // set to true only while troubleshooting
    timeout: 7000,
    preventRunning: true,
    prevent: ({ el }) => el && (el.hasAttribute("data-barba-prevent") || el.closest(".w-editor")),
    transitions: [
      {
        name: "default",
        sync: true,

        async once(data) {
          const container = data.next.container;
          initLenis();
          nav = initNav();
          safe("card hover", initCardHover);
          applyThemeFrom(container);

          // SplitText and line reveals must measure the real font
          if (document.fonts && document.fonts.ready) {
            await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1000))]);
          }

          currentPage = safe("init page (first load)", () => initPage(container, { delay: 0.1 }));
          resetPage(container);
          ScrollTrigger.refresh();
          if (currentPage) safe("page ready", () => currentPage.ready());
          updateNavTheme();
        },

        leave(data) {
          return runPageLeaveAnimation(data.current.container, data.next.container);
        },

        enter(data) {
          return runPageEnterAnimation(data.next.container);
        }
      }
    ]
  });
})();
