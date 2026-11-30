/*
  The signature glass: a pill that rests on the hero headline, bends the words under it,
  and can be dragged. It is an enhancement, not a dependency: without WebGPU, on a phone,
  on Save-Data or when the capture fails, the page keeps its CSS glass and nothing else
  changes. The effect is still (no animation of its own), so a frame is drawn only after
  a capture or a drag.
*/

import { GlassRenderer } from "./glass-renderer.js";
import { GLASS_LOOK, GLASS_SHAPE } from "./glass-uniforms.js";
import { capturePage, capturePixelRatio, settleHero } from "./capture-page.js";

const GLASS_CSS_WIDTH = 340;
const GLASS_CSS_HEIGHT = GLASS_CSS_WIDTH * GLASS_SHAPE.height / GLASS_SHAPE.width;
// glass-space units are square, so the normalised radius lands on half the pill's width
const GLASS_RADIUS = GLASS_SHAPE.radius * GLASS_CSS_WIDTH / 2;
const MOBILE = "(max-width: 639px)";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * The lens magnifies whatever sits under its centre, so it needs a word there, not the gap
 * between two. The h1 is a block, and in Hebrew its right-aligned lines leave half the box
 * empty; measuring the longest word puts the glass on ink in both directions.
 */
function longestWord(headline) {
  if (!("Segmenter" in Intl)) return null;
  let segmenter;
  try {
    segmenter = new Intl.Segmenter(document.documentElement.lang || undefined, { granularity: "word" });
  } catch {
    return null;
  }
  const nodes = document.createTreeWalker(headline, NodeFilter.SHOW_TEXT);
  let longest = null;
  for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
    for (const part of segmenter.segment(node.data)) {
      if (!part.isWordLike) continue;
      const range = document.createRange();
      range.setStart(node, part.index);
      range.setEnd(node, part.index + part.segment.length);
      for (const rect of range.getClientRects()) {
        if (rect.width > 1 && rect.height > 1 && (!longest || rect.width > longest.width)) longest = rect;
      }
    }
  }
  return longest;
}

function restingOnHeadline(hero, headline) {
  const heroBox = hero.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(headline);
  const lines = [...range.getClientRects()].filter((rect) => rect.width > 1 && rect.height > 1);
  const longest = lines.reduce(
    (widest, rect) => (rect.width > widest.width ? rect : widest),
    lines[0] ?? headline.getBoundingClientRect(),
  );
  const spot = longestWord(headline) ?? longest;
  return {
    x: spot.left - heroBox.left + (spot.width - GLASS_CSS_WIDTH) / 2,
    y: spot.top - heroBox.top + spot.height / 2 - GLASS_CSS_HEIGHT / 2,
  };
}

/**
 * The lens belongs to the headline. Keeping it on and just around the h1 means a drag can
 * never park it over the hero's buttons, where the canvas would eat the click.
 */
function clampToHeadline(spot, hero, headline) {
  const heroBox = hero.getBoundingClientRect();
  const head = headline.getBoundingClientRect();
  const next = headline.nextElementSibling;
  const floor = next
    ? next.getBoundingClientRect().top - heroBox.top - 8
    : head.bottom - heroBox.top;
  const padX = 16;
  const padY = 32;
  const nav = document.querySelector(".nav");
  const ceiling = (nav ? nav.offsetHeight : 0) + 8;
  const minX = head.left - heroBox.left - padX;
  const minY = Math.max(ceiling, head.top - heroBox.top - padY);
  const maxX = Math.max(minX, head.right - heroBox.left + padX - GLASS_CSS_WIDTH);
  const maxY = Math.max(minY, floor - GLASS_CSS_HEIGHT);
  return {
    x: clamp(spot.x, minX, maxX),
    y: clamp(spot.y, minY, maxY),
  };
}

function makeDraggable(canvas, place, current, onMove) {
  let grab = null;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    grab = { pointerX: event.clientX, pointerY: event.clientY, from: current() };
    canvas.classList.add("is-grabbing");
    event.preventDefault();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!grab) return;
    onMove();
    place({
      x: grab.from.x + event.clientX - grab.pointerX,
      y: grab.from.y + event.clientY - grab.pointerY,
    });
  });
  const drop = (event) => {
    if (!grab) return;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    grab = null;
    canvas.classList.remove("is-grabbing");
  };
  canvas.addEventListener("pointerup", drop);
  canvas.addEventListener("pointercancel", drop);
}

function whenIdle(callback) {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(callback, { timeout: 2500 });
  } else {
    window.setTimeout(callback, 1200);
  }
}

async function start() {
  if (!navigator.gpu || window.matchMedia(MOBILE).matches) return;
  if (window.matchMedia("(forced-colors: active)").matches) return;
  if (navigator.connection?.saveData) return;

  const hero = document.querySelector(".hero");
  const headline = hero?.querySelector("h1");
  if (!hero || !headline) return;

  let device;
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) return;
    device = await adapter.requestDevice();
  } catch {
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.className = "hero-glass";
  canvas.setAttribute("aria-hidden", "true");
  canvas.setAttribute("role", "presentation");
  canvas.tabIndex = -1;
  canvas.style.width = `${GLASS_CSS_WIDTH}px`;
  canvas.style.height = `${GLASS_CSS_HEIGHT}px`;
  canvas.style.borderRadius = `${GLASS_RADIUS}px`;
  canvas.style.clipPath = `inset(0 round ${GLASS_RADIUS}px)`;
  hero.append(canvas);

  let renderer;
  try {
    renderer = new GlassRenderer(device, canvas);
  } catch (error) {
    console.warn("[liquid glass] this GPU cannot draw the lens; keeping the CSS glass", error);
    canvas.remove();
    device.destroy();
    return;
  }
  const look = () => GLASS_LOOK[document.documentElement.dataset.theme === "dark" ? "dark" : "light"];
  let pixelRatio = 1;
  let spot = clampToHeadline(restingOnHeadline(hero, headline), hero, headline);
  let captureToken = 0;
  let active = true;
  let moved = false;
  let resizeTimer = 0;
  let observer = null;

  const sizeCanvas = () => {
    pixelRatio = capturePixelRatio(hero, device);
    canvas.width = Math.max(1, Math.round(GLASS_CSS_WIDTH * pixelRatio));
    canvas.height = Math.max(1, Math.round(GLASS_CSS_HEIGHT * pixelRatio));
  };

  const render = () => {
    if (!active || !renderer.hasPage) return;
    const canvasBox = canvas.getBoundingClientRect();
    const heroBox = hero.getBoundingClientRect();
    renderer.render({
      x: (canvasBox.left - heroBox.left) * pixelRatio,
      y: (canvasBox.top - heroBox.top) * pixelRatio,
      width: canvas.width,
      height: canvas.height,
    }, look());
  };

  const place = (next) => {
    spot = clampToHeadline(next, hero, headline);
    canvas.style.transform = `translate3d(${spot.x}px, ${spot.y}px, 0)`;
    render();
  };

  const recapture = async () => {
    if (!active) return;
    const token = ++captureToken;
    try {
      sizeCanvas();
      const texture = await capturePage(hero, pixelRatio, device);
      if (!active || token !== captureToken) {
        texture.destroy();
        return;
      }
      renderer.showPage(texture);
      canvas.dataset.ready = "";
      render();
    } catch (error) {
      console.warn("[liquid glass] the hero capture failed; keeping the CSS glass", error);
      teardown();
    }
  };

  const scheduleCapture = () => {
    if (!active) return;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => void recapture(), 220);
  };

  function teardown() {
    if (!active) return;
    active = false;
    captureToken++;
    window.clearTimeout(resizeTimer);
    renderer.destroy();
    canvas.remove();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("langchange", onLanguage);
    observer?.disconnect();
    device.destroy();
  }

  function onResize() {
    if (!active) return;
    if (window.matchMedia(MOBILE).matches) {
      teardown();
      return;
    }
    if (!moved) spot = clampToHeadline(restingOnHeadline(hero, headline), hero, headline);
    place(spot);
    scheduleCapture();
  }

  function onLanguage() {
    if (!active) return;
    if (!moved) place(restingOnHeadline(hero, headline));
    scheduleCapture();
  }

  observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "attributes") scheduleCapture();
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "lang", "dir"] });

  window.addEventListener("resize", onResize);
  document.addEventListener("langchange", onLanguage);

  device.lost.then((info) => {
    if (!active) return;
    console.warn("[liquid glass] the GPU device was lost", info.reason);
    teardown();
  });

  place(spot);
  makeDraggable(canvas, place, () => spot, () => { moved = true; });
  // let the page's own entrance land before photographing it, so the lens never shows
  // a finished hero over a hero that is still fading in
  await new Promise((resolve) => window.setTimeout(resolve, 750));
  await settleHero(hero);
  // the entrance's translateY is gone now; resting coordinates taken during it are stale
  if (!moved) place(restingOnHeadline(hero, headline));
  await recapture();
}

const boot = () => whenIdle(() => {
  start().catch((error) => console.warn("[liquid glass] the lens could not start; keeping the CSS glass", error));
});
if (document.readyState === "complete") boot();
else window.addEventListener("load", boot, { once: true });

// Going narrow tears the lens down; coming back should bring it back without a reload.
let wasMobile = window.matchMedia(MOBILE).matches;
window.addEventListener("resize", () => {
  const isMobile = window.matchMedia(MOBILE).matches;
  if (wasMobile && !isMobile) boot();
  wasMobile = isMobile;
});
