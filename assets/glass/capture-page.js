/*
  Takes the still picture of the hero that the shader bends. html2canvas-pro is loaded
  only when the lens is actually about to appear, and from this site: the page never
  asks a third party for a script.

  The hero's entrance animation is frozen in the clone, never in the live page. A clone
  restarts CSS animations from their first keyframe, which would photograph the hero
  half invisible; freezing the live page instead would restart its entrance when the
  freeze is removed. `onclone` touches only the copy html2canvas draws.
*/

const HTML2CANVAS_URL = new URL("../vendor/html2canvas-pro.min.js", import.meta.url).href;

const FREEZE = `
  .hero-copy > *, .hero-visual {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
  /* the lens is above the hero and would otherwise photograph its own last frame */
  .hero-glass { display: none !important; }
`;

function loadHtml2Canvas() {
  if (window.html2canvas) return Promise.resolve(window.html2canvas);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = HTML2CANVAS_URL;
    script.async = true;
    script.onload = () => window.html2canvas
      ? resolve(window.html2canvas)
      : reject(new Error("html2canvas-pro loaded without a global"));
    script.onerror = () => reject(new Error("html2canvas-pro could not be loaded"));
    document.head.append(script);
  });
}

/** The largest scale the page picture can use without asking for a texture the GPU cannot hold. */
export function capturePixelRatio(hero, device) {
  const largestSide = Math.max(hero.offsetWidth, hero.offsetHeight);
  const fitsSide = device.limits.maxTextureDimension2D / largestSide;
  const fitsMemory = Math.sqrt(8_000_000 / (hero.offsetWidth * hero.offsetHeight));
  return Math.max(0.5, Math.min(window.devicePixelRatio || 1, 2, fitsSide, fitsMemory));
}

/** Waits for the hero's entrance so the live page and the captured picture are the same. */
export async function settleHero(hero, timeout = 2200) {
  const animations = hero.getAnimations({ subtree: true });
  if (animations.length === 0) return;
  await Promise.race([
    Promise.all(animations.map((animation) => animation.finished.catch(() => {}))),
    new Promise((resolve) => window.setTimeout(resolve, timeout)),
  ]);
}

export async function capturePage(hero, pixelRatio, device) {
  await document.fonts.ready;

  const html2canvas = await loadHtml2Canvas();
  const pageCanvas = await html2canvas(hero, {
    backgroundColor: getComputedStyle(document.body).backgroundColor,
    scale: pixelRatio,
    logging: false,
    onclone: (clonedDocument) => {
      const style = clonedDocument.createElement("style");
      style.textContent = FREEZE;
      clonedDocument.head.append(style);
    },
  });

  const image = await createImageBitmap(pageCanvas);
  const size = [image.width, image.height];
  const texture = device.createTexture({
    label: "page capture",
    size,
    format: "rgba8unorm",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
  });
  device.queue.copyExternalImageToTexture({ source: image }, { texture }, size);
  image.close();
  return texture;
}
