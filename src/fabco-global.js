// =====================================================================
// FABCO: SITE SCRIPT  (fabco-site v1.7.1)
// Source of truth: src/fabco-global.js in github.com/Joseph-twc/fabco-site.
// Loaded by Webflow from Cloudflare Pages (fabco.min.js), after the libraries in Footer code.
// To tune the reveals, edit REVEAL just below the "use strict" line.
// Version history: RELEASES.md (pre-hosting history at the bottom).
//
// Markup it expects (all outside the Barba container unless noted):
//   body[data-barba="wrapper"]
//   [data-transition-wrap] > [data-transition-panel], [data-transition-label] > [data-transition-label-text]
//   [data-twostep-nav] … [data-nav-status] … [data-nav-toggle="toggle"|"close"]  (nav, once built)
//   main[data-barba="container"][data-barba-namespace][data-page-name="Home"][data-page-theme="light"]
//   Reveals: data-reveal="lines" | "stagger" (+ data-reveal-delay, data-reveal-stagger,
//     data-reveal-y; data-reveal-item marks stagger items by hand). See initReveals.
//   Card hover: [data-card-hover] > … [data-card-hover-media] (photo wrapper)
//   Directional hover: [data-directional-hover] (data-type="all"|"x"|"y") >
//     [data-directional-hover-item] > [data-directional-hover-tile]
//   Card arrow: .card-arrow_wrapper (or [data-card-arrow]) > … .arrow-icon
//     (or [data-card-arrow-icon]), anywhere inside the card
//   Capabilities index: [data-cap-index] > [data-cap-index-list] > [data-cap-index-item] >
//     [data-cap-index-tab] + [data-cap-index-panel]. See initCapIndex.
//   Slider (old, hidden): [data-slider="list"] > [data-slider="slide"], [data-slider-button="prev"|"next"],
//     [data-slide-count="step"|"total"], all inside one section (or [data-slider-root])
//   Footer: footer[data-footer-parallax] > [data-footer-parallax-inner] + [data-footer-parallax-dark]
//   Gradient: data-gradient on any element (the footer's [data-footer-parallax-inner]);
//     optional data-gradient-color, -bg, -speed, -scale, -warp, -grain, -grain-size,
//     -grain-fps, -mix, -warmth, -fps. See GRADIENT and initGradients.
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
    charsStagger: 0.025,     // data-reveal="chars": gap between characters
    charsSpread: 0.5,        // ...but all characters start within this many seconds (long headings)
    cardDuration: 0.8,       // each card's fade up
    cardEase: "osmo",
    cardStagger: 0.1,        // gap between cards
    cardY: 1.5,              // how far the cards rise, in em (0 = fade only)
    start: "top 88%"         // starts when the element's top is 88% down the screen
  };

  // ===== INTRO SETTINGS (v1.5.0): the Home steel mark's heat flash. Edit here. =====
  // The page-load intro is otherwise the reveals above plus two CSS animations: the blob bloom
  // and the nav drop (Global CSS section 18). The mark draws in as a wireframe, fills
  // with steel, then flashes hot as the fill lands and cools back to black.
  const INTRO = {
    heatPeak: 2.6,   // the orange light under the mark at the flash (it rests at 0.9)
    glowPeak: 0.32,  // orange glow in the steel itself at the flash (0 = light only)
    coolTime: 1.6    // seconds for the steel to cool back to rest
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
  // Capabilities slider: Draggable + InertiaPlugin (footer libraries). Without them it still
  // works from the arrows, cards and keyboard, just not by dragging.
  if (typeof Draggable !== "undefined") gsap.registerPlugin(Draggable);
  if (typeof InertiaPlugin !== "undefined") gsap.registerPlugin(InertiaPlugin);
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
  // REVEALS (v0.13.0): attribute-driven, per page.
  //   data-reveal="lines"    on a heading or paragraph (or a Rich Text block: each
  //                          paragraph/heading inside reveals in turn)
  //   data-reveal="chars"    (or "letters", v1.6.0) on a one-line heading: the characters
  //                          rise one after another, same ease and duration as lines
  //   data-reveal="stagger"  on the element that holds the cards. Items are:
  //                          any [data-reveal-item] inside it, else the Collection
  //                          Items of a CMS list inside it, else its direct children
  //   Options (all optional, on the same element):
  //     data-reveal-delay="0.2"     extra seconds before it starts
  //     data-reveal-stagger="0.08"  seconds between lines / characters / cards
  //     data-reveal-y="1.5"         stagger only: rise distance in em (0 = fade only)
  //     data-reveal-duration="1"    seconds per line / card
  //     data-reveal-ease="power2.out"  any GSAP ease name
  //   Defaults: REVEAL at the top of the script.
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
  function inFirstScreen(el, container) {
    const r = el.getBoundingClientRect();
    const top = r.top - container.getBoundingClientRect().top;
    return r.height + r.width > 0 && top < window.innerHeight * 0.88;
  }

  // Rich Text (or any wrapper of text blocks): split its blocks one by one
  const TEXT_BLOCKS = "p, h1, h2, h3, h4, h5, h6, li, blockquote, figcaption";
  function lineTargets(el) {
    if (el.matches(TEXT_BLOCKS)) return [el];
    const blocks = Array.from(el.children).filter((c) => c.matches(TEXT_BLOCKS) || c.matches("ul, ol"));
    if (!blocks.length) return [el];
    return blocks.flatMap((b) => (b.matches("ul, ol") ? Array.from(b.children) : [b]));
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
    const splits = lineTargets(el).map((target, i) =>
      SplitText.create(target, {
        type: "lines",
        mask: "lines",
        linesClass: "fabco-line",
        autoSplit: true,  // re-split when fonts load or the width changes
        onSplit(self) {
          const tw = gsap.from(self.lines, {
            yPercent: 115,
            duration,
            ease,
            stagger,
            paused: !played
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
    const cms = el.matches(".w-dyn-items") ? el : el.querySelector(".w-dyn-items");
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

      if (type === "lines" || type === "chars" || type === "letters") {
        const first = inFirstScreen(el, container);
        const r = type === "lines" ? revealLines(el, !first) : revealChars(el);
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
      if (!wrap.closest("[data-card-hover]")) {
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
  // DIRECTIONAL LIST HOVER (Osmo resource, v0.15.0). Attributes unchanged:
  //   [data-directional-hover]                the list (data-type: all | x | y)
  //     [data-directional-hover-item]          each row/card (CMS items are fine)
  //       [data-directional-hover-tile]        the fill that slides in
  // The tile slides in from the edge the cursor crossed and out through the edge
  // it leaves by; the item gets data-status="enter-top", "leave-left" etc. for
  // any extra styling. FabCo changes to Osmo's script:
  //   - built per page from initPage, listeners and inline styles removed on leave
  //   - mouse/pen only: a tap on touch never leaves a tile stuck half-way
  //   - keyboard: focusing a link in the item slides the tile in from the bottom
  //   - reduced motion: the tile still shows, without sliding (Global CSS 14)
  // -------------------------------------------------------------------

  const DIR_TRANSFORM = {
    top: "translateY(-100%)",
    bottom: "translateY(100%)",
    left: "translateX(-100%)",
    right: "translateX(100%)"
  };

  function hoverDirection(e, el, type) {
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (type === "y") return y < r.height / 2 ? "top" : "bottom";
    if (type === "x") return x < r.width / 2 ? "left" : "right";
    const d = { top: y, right: r.width - x, bottom: r.height - y, left: x };
    return Object.keys(d).reduce((a, b) => (d[a] <= d[b] ? a : b));
  }

  function initDirectionalHover(container, cleanups) {
    const lists = container.querySelectorAll("[data-directional-hover]");
    if (!lists.length) return;
    const ac = new AbortController();
    const on = { signal: ac.signal };
    const touched = [];

    lists.forEach((list) => {
      const type = list.getAttribute("data-type") || "all";
      list.querySelectorAll("[data-directional-hover-item]").forEach((item) => {
        const tile = item.querySelector("[data-directional-hover-tile]");
        if (!tile) return;
        touched.push([item, tile]);
        let shown = false;

        const enter = (dir) => {
          // jump to the entry edge with no transition, then slide in
          tile.style.transition = "none";
          tile.style.transform = DIR_TRANSFORM[dir] || "translate(0, 0)";
          void tile.offsetHeight;
          tile.style.transition = "";
          tile.style.transform = "translate(0%, 0%)";
          item.setAttribute("data-status", "enter-" + dir);
          shown = true;
        };
        const leave = (dir) => {
          item.setAttribute("data-status", "leave-" + dir);
          tile.style.transform = DIR_TRANSFORM[dir] || "translate(0, 0)";
          shown = false;
        };

        item.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "touch") return;
          enter(hoverDirection(e, item, type));
        }, on);
        item.addEventListener("pointerleave", (e) => {
          if (e.pointerType === "touch" || !shown) return;
          if (item.matches(":focus-within")) return; // keyboard focus keeps it open
          leave(hoverDirection(e, item, type));
        }, on);
        // Keyboard: in from the bottom while a link inside has visible focus
        item.addEventListener("focusin", (e) => {
          if (!shown && e.target.matches && e.target.matches(":focus-visible")) enter("bottom");
        }, on);
        item.addEventListener("focusout", (e) => {
          if (shown && !item.contains(e.relatedTarget) && !item.matches(":hover")) leave("bottom");
        }, on);
      });
    });

    cleanups.push(() => {
      ac.abort();
      touched.forEach(([item, tile]) => {
        item.removeAttribute("data-status");
        tile.style.removeProperty("transition");
        tile.style.removeProperty("transform");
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
  // CAPABILITIES SLIDER (v0.17.2; started from Osmo's "draggable infinite GSAP slider",
  // Joseph 2026-12-08). Osmo's attributes, unchanged:
  //   [data-slider="list"] > [data-slider="slide"]   the track and its cards (CMS: the
  //                                                  attribute goes on the Collection Item)
  //   [data-slider-button="prev"|"next"]             the arrows
  //   [data-slide-count="step"] / [data-slide-count="total"]   rolling number / total
  // The arrows and counter are looked up inside [data-slider-root] if the section has it,
  // else inside the list's nearest <section>, so two sliders on one page stay separate.
  // The first card in view is the current one: the counter shows its number and it gets
  // data-state="active" (the rest "inactive") for any styling. No card is dimmed (Joseph).
  // How the loop works: every card sits at (its place + one shared offset), wrapped
  // around a band that starts a full card width past the LEFT edge of the screen, so a
  // card slides all the way off the screen before it moves to the back of the line. The
  // left gutter shows the previous card, as a real carousel would.
  // Needs enough cards to fill the screen plus one (7 cards at 50vw is plenty).
  // Built per Barba page and removed on leave; re-measures on width changes, after fonts
  // load and once the page is ready. Keyboard: the arrows are buttons, ← → move while
  // focus is in the section, tabbing into a card brings it to the front. A drag never
  // counts as a click. Reduced motion: moves are instant; dragging still works.
  // Timing lives in SLIDER just below.
  // -------------------------------------------------------------------
  const SLIDER = {
    duration: 0.725,       // arrow / click move
    ease: "power3",
    numberDuration: 0.45,  // the rolling counter
    label: "Capabilities"  // read out by screen readers unless the list has its own aria-label
  };

  const pad2 = (n) => (n < 10 ? "0" + n : String(n));

  // The loop itself. Returns { goTo, next, prev, refresh, kill }.
  function createSliderLoop(list, slides, onChange) {
    const n = slides.length;
    const setX = slides.map((s) => gsap.quickSetter(s, "x", "px"));
    const state = { pos: 0 };  // shared offset in px (negative = moved left)
    let offsets = [];          // each card's place, from the first card's left edge
    let widths = [];
    let period = 0;            // length of the whole line of cards, incl. the gap after the last
    let lead = 0;              // first card's left edge, from the left of the screen
    let index = -1;
    let tween = null;
    let draggable = null;
    const wrapPeriod = (v) => ((v % period) + period) % period;

    function measure() {
      gsap.set(slides, { x: 0 });
      const first = slides[0].getBoundingClientRect().left;
      offsets = slides.map((s) => s.getBoundingClientRect().left - first);
      widths = slides.map((s) => s.offsetWidth);
      const gap = n > 1 ? Math.max(0, offsets[1] - offsets[0] - widths[0]) : 0;
      period = offsets[n - 1] + widths[n - 1] + gap;
      lead = Math.max(0, first);
    }

    function indexAt(pos) {
      const p = wrapPeriod(-pos);
      let best = 0;
      let bestD = Infinity;
      offsets.forEach((o, i) => {
        let d = Math.abs(o - p);
        d = Math.min(d, period - d);
        if (d < bestD) { bestD = d; best = i; }
      });
      return best;
    }

    function render() {
      slides.forEach((s, i) => {
        // the card's left edge, kept inside [band start, band start + period)
        const start = -lead - widths[i];
        const left = start + wrapPeriod(offsets[i] + state.pos - start);
        setX[i](left - offsets[i]);
      });
      // current card = the one whose place is nearest the resting line
      const best = indexAt(state.pos);
      if (best !== index) {
        index = best;
        onChange(best);
      }
    }

    // nearest resting offset for card k from where the line is now
    const restFor = (k, from) => {
      const base = -offsets[k];
      return base + Math.round((from - base) / period) * period;
    };
    const nearestRest = (v) => {
      let best = v;
      let bestD = Infinity;
      for (let k = 0; k < n; k++) {
        const t = restFor(k, v);
        if (Math.abs(t - v) < bestD) { bestD = Math.abs(t - v); best = t; }
      }
      return best;
    };

    function moveTo(target) {
      if (tween) tween.kill();
      if (reducedMotion) {
        state.pos = target;
        render();
        return;
      }
      tween = gsap.to(state, { pos: target, duration: SLIDER.duration, ease: SLIDER.ease, onUpdate: render });
    }
    const goTo = (k) => moveTo(restFor(((k % n) + n) % n, state.pos));
    // next/prev step from the card we're heading to, so fast clicks queue up properly
    const heading = () => (tween && tween.isActive() ? tween.vars.pos : nearestRest(state.pos));
    const step = (dir) => {
      const from = heading();
      const cur = indexAt(from);
      const k = (cur + dir + n) % n;
      let d = -(offsets[k] - offsets[cur]);
      d = d - Math.round(d / period) * period; // shortest way round
      if (d === 0) d = -dir * period;
      moveTo(from + d);
    };

    measure();
    render();

    if (typeof Draggable === "function") {
      const proxy = document.createElement("div");
      draggable = Draggable.create(proxy, {
        trigger: list,
        type: "x",
        inertia: typeof InertiaPlugin !== "undefined",
        onPressInit() {
          if (tween) tween.kill();
          gsap.set(proxy, { x: state.pos });
        },
        onDrag() { state.pos = this.x; render(); },
        onThrowUpdate() { state.pos = this.x; render(); },
        onRelease() {
          // no momentum plugin: settle on the nearest card ourselves
          if (typeof InertiaPlugin === "undefined") moveTo(nearestRest(state.pos));
        },
        snap: (v) => nearestRest(v)
      })[0];
    }

    return {
      goTo,
      next: () => step(1),
      prev: () => step(-1),
      current: () => index,
      refresh() {
        const keep = Math.max(0, index);
        if (tween) tween.kill();
        measure();
        state.pos = -offsets[keep];
        index = -1;
        render();
      },
      kill() {
        if (tween) tween.kill();
        if (draggable) draggable.kill();
        gsap.set(slides, { clearProps: "transform" });
      }
    };
  }

  function initSliders(container, cleanups, readies) {
    const lists = container.querySelectorAll('[data-slider="list"]');
    if (!lists.length) return;
    const ac = new AbortController();
    const on = { signal: ac.signal };
    const built = [];
    let alive = true;

    lists.forEach((list) => {
      const slides = [...list.querySelectorAll('[data-slider="slide"]')];
      if (slides.length < 2) return;
      const root = list.closest("[data-slider-root]") || list.closest("section") || container;
      const prevBtn = root.querySelector('[data-slider-button="prev"]');
      const nextBtn = root.querySelector('[data-slider-button="next"]');
      const totalEl = root.querySelector('[data-slide-count="total"]');
      const stepEl = root.querySelector('[data-slide-count="step"]');
      const stepsParent = stepEl && stepEl.parentElement;
      const count = slides.length;

      if (totalEl) totalEl.textContent = pad2(count);
      const steps = [];
      if (stepsParent) {
        stepsParent.innerHTML = "";
        slides.forEach((_, i) => {
          const clone = stepEl.cloneNode(true);
          clone.textContent = pad2(i + 1);
          stepsParent.appendChild(clone);
          steps.push(clone);
        });
      }
      // The counter is visual only (its column holds every number): screen readers get
      // "3 of 8" on the card instead. Hide the whole counter (step + total) if it's one block.
      let counter = totalEl || stepsParent;
      while (counter && stepsParent && !counter.contains(stepsParent)) counter = counter.parentElement;
      if (counter && counter !== root && !counter.contains(list)) counter.setAttribute("aria-hidden", "true");
      else if (stepsParent) stepsParent.setAttribute("aria-hidden", "true");

      // Screen readers: a labelled carousel of numbered slides
      list.setAttribute("role", "group");
      list.setAttribute("aria-roledescription", "carousel");
      if (!list.hasAttribute("aria-label")) list.setAttribute("aria-label", SLIDER.label);
      if (list.parentElement && list.parentElement.getAttribute("role") === "list") list.parentElement.setAttribute("role", "none");
      slides.forEach((slide, i) => {
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "slide");
        slide.setAttribute("aria-label", (i + 1) + " of " + count);
      });

      let first = true;
      const loop = createSliderLoop(list, slides, (a) => {
        slides.forEach((s, i) => s.setAttribute("data-state", i === a ? "active" : "inactive"));
        if (!steps.length) return;
        const y = -100 * a + "%";
        if (first || reducedMotion) gsap.set(steps, { y });
        else gsap.to(steps, { y, ease: SLIDER.ease, duration: SLIDER.numberDuration, overwrite: true });
        first = false;
      });

      // Arrows: real buttons for keyboards and screen readers, whatever the Designer used
      [[prevBtn, loop.prev, "Previous"], [nextBtn, loop.next, "Next"]].forEach(([btn, fn, name]) => {
        if (!btn) return;
        if (btn.tagName !== "BUTTON") {
          btn.setAttribute("role", "button");
          btn.setAttribute("tabindex", "0");
          btn.addEventListener("keydown", (e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            fn();
          }, on);
        } else if (!btn.hasAttribute("type")) {
          btn.setAttribute("type", "button");
        }
        if (!btn.hasAttribute("aria-label") && !btn.textContent.trim()) btn.setAttribute("aria-label", name + " card");
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          fn();
        }, on);
      });

      // ← → anywhere in the section, unless focus is in a form field
      root.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
        e.preventDefault();
        if (e.key === "ArrowLeft") loop.prev();
        else loop.next();
      }, on);

      // A drag ends with a click on the card under the pointer: ignore that one
      let downX = 0;
      let dragged = false;
      list.addEventListener("pointerdown", (e) => {
        downX = e.clientX;
        dragged = false;
      }, on);
      list.addEventListener("pointermove", (e) => {
        if (Math.abs(e.clientX - downX) > 6) dragged = true;
      }, on);

      slides.forEach((slide, i) => {
        slide.addEventListener("click", (e) => {
          if (dragged) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          // A card that is a link (or holds one) just follows it. Otherwise a click
          // brings the card to the front.
          if (e.target.closest && e.target.closest("a")) return;
          if (i !== loop.current()) loop.goTo(i);
        }, { capture: true, signal: ac.signal });
        slide.addEventListener("focusin", (e) => {
          if (i !== loop.current() && e.target.matches && e.target.matches(":focus-visible")) loop.goTo(i);
        }, on);
      });

      list.setAttribute("data-slider-ready", "");
      built.push({ loop, steps });
    });

    if (!built.length) return;
    const refreshAll = () => {
      if (alive) built.forEach(({ loop }) => safe("slider refresh", () => loop.refresh()));
    };

    // Re-measure when the width changes (the em scaling resizes the cards with it)
    let lastWidth = window.innerWidth;
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(refreshAll, 150);
    }, on);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshAll);
    readies.push(refreshAll);

    cleanups.push(() => {
      alive = false;
      ac.abort();
      clearTimeout(resizeTimer);
      built.forEach(({ loop, steps }) => {
        loop.kill();
        if (steps.length) gsap.killTweensOf(steps);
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
    drawTime: 1.6,     // s, wireframe draw-in
    fillTime: 1.1,     // s, steel fill (starts 0.25 s after the draw)
    turn: 0.35,        // rad toward the cursor
    grain: 0.6,        // 0.75 is the saved alternative
    narrow: 800        // px: below this the mark is centred at 90% width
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
      transparent: true, opacity: reduce ? 1 : 0,
      emissive: heat, emissiveIntensity: 0  // the intro's heat flash (INTRO)
    });
    const solid = new THREE.Mesh(solidGeo, steel);
    group.add(solid);
    const lineMat = new THREE.LineBasicMaterial({ color: cssHex("--hero-mark-lines", MARK.line), transparent: true, opacity: lineOpacity });
    const lines = new THREE.LineSegments(edgeGeo, lineMat);
    group.add(lines);
    const edgeCount = edgeGeo.attributes.position.count;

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
    const heatLight = addPoint(heat, 0.9, [0.05, -0.9, -0.25]); // heat from below (flashes in the intro)
    addPoint(cssHex("--hero-mark-core", MARK.gold), 0.2, [0.7, -0.6, -0.6]);                  // hot core, lower right, behind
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
      points.forEach((p) => {
        const [x, y, z] = p.userData.rel;
        p.position.set(group.position.x + x * 520 * 1.1, group.position.y + y * 520, z * 520 * 1.6);
      });
      if (!running) renderer.render(scene, cam); // keep a still frame correct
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
      const fillStart = MARK.drawTime + 0.25;
      const fill = reduce ? 1 : ease((t - fillStart) / MARK.fillTime);
      lines.geometry.setDrawRange(0, Math.floor((edgeCount * draw) / 2) * 2);
      // v1.5.0 fix: a mesh at opacity 0 still writes depth, which hid the wireframe draw-in
      solid.visible = fill > 0;
      steel.opacity = fill;
      // Heat flash: rises fast as the fill lands, then cools back to rest
      const ft = t - (fillStart + MARK.fillTime * 0.55);
      const hot = reduce || ft < 0 ? 0 : ft < 0.18 ? ft / 0.18 : Math.exp(-(ft - 0.18) / (INTRO.coolTime / 3.2));
      heatLight.intensity = 0.9 + (INTRO.heatPeak - 0.9) * hot;
      steel.emissiveIntensity = INTRO.glowPeak * hot * hot;
      lineMat.opacity = lineOpacity * (1 - fill * 0.85);
      cx += (tx - cx) * 0.04;
      cy += (ty - cy) * 0.04;
      const idle = reduce ? 0 : Math.sin(now / 2600) * 0.06;
      group.rotation.y = base.y + cx * MARK.turn + idle;
      group.rotation.x = base.x + cy * MARK.turn * 0.5;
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
  function initPage(container, opts) {
    opts = opts || {};
    const cleanups = [];
    const readies = []; // run in ready(), once the page is at the top and measured
    let armReveals = null;
    const ctx = gsap.context(() => {
      initNavTheme(container);
      safe("hero mark", () => initHeroMark(container, opts, cleanups));
      // Runs under reduced motion too: the CSS drops the slide, the tile still shows
      safe("directional hover", () => initDirectionalHover(container, cleanups));
      // Tabs are content, not decoration: they run under reduced motion too
      safe("logo tabs", () => initLogoTabs(container, cleanups));
      // The index is content, not decoration: it runs under reduced motion too (instant swaps)
      safe("capabilities index", () => initCapIndex(container, cleanups));
      // The slider is navigation, not decoration: it runs under reduced motion too (instant moves)
      safe("sliders", () => initSliders(container, cleanups, readies));
      // Runs under reduced motion too: it draws one still frame
      safe("gradients", () => initGradients(container, cleanups));
      // Runs under reduced motion too: it shows the bars complete, with no playhead
      safe("schedule", () => initSchedule(container, cleanups));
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
