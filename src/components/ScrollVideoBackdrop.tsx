import {useEffect, useRef} from 'react';
import {SCROLL_FRAMES} from '../data/scrollFrames';

const FRAME_COUNT = SCROLL_FRAMES.length;

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
) {
  const imgWidth = img.naturalWidth || img.width;
  const imgHeight = img.naturalHeight || img.height;
  if (!imgWidth || !imgHeight) {
    return;
  }

  const canvasRatio = canvasWidth / canvasHeight;
  const imgRatio = imgWidth / imgHeight;

  let drawWidth = canvasWidth;
  let drawHeight = canvasHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / imgRatio;
    offsetY = (canvasHeight - drawHeight) / 2;
  } else {
    drawHeight = canvasHeight;
    drawWidth = canvasHeight * imgRatio;
    offsetX = (canvasWidth - drawWidth) / 2;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

function getNearestLoadedFrame(
  targetIndex: number,
  images: Array<HTMLImageElement | null>,
  loaded: Uint8Array,
): HTMLImageElement | null {
  if (loaded[targetIndex] && images[targetIndex]) {
    return images[targetIndex];
  }
  for (let offset = 1; offset < FRAME_COUNT; offset += 1) {
    const prev = targetIndex - offset;
    if (prev >= 0 && loaded[prev] && images[prev]) {
      return images[prev];
    }
    const next = targetIndex + offset;
    if (next < FRAME_COUNT && loaded[next] && images[next]) {
      return images[next];
    }
  }
  return null;
}

/**
 * Razor-sharp, scroll-synchronized frame-by-frame video animation.
 * - Zero opacity fading transitions, zero blur filters.
 * - Maps page scroll 0% -> 100% directly across all 203 frames.
 * - High-DPI crisp canvas rendering with progressive preloading.
 * - Clean tonal scrim adapts seamlessly between Light and Dark themes.
 */
export function ScrollVideoBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d', {alpha: false});
    if (!ctx) {
      return;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReducedMotion = reducedMotionQuery.matches;
    let isDisposed = false;

    const images: Array<HTMLImageElement | null> = new Array(FRAME_COUNT).fill(null);
    const loaded = new Uint8Array(FRAME_COUNT);
    const queued = new Uint8Array(FRAME_COUNT);

    let targetFrame = 0;
    let smoothFrame = 0;
    let lastDrawnIndex = -1;
    let rafId: number | null = null;
    let loadTimerId: number | null = null;

    const getScrollFrame = (): number => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
      return progress * (FRAME_COUNT - 1);
    };

    const drawFrame = (index: number) => {
      const img = getNearestLoadedFrame(index, images, loaded);
      if (img) {
        drawCoverImage(ctx, img, canvas.width, canvas.height);
        lastDrawnIndex = index;
      }
    };

    const updateCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      lastDrawnIndex = -1;
      drawFrame(Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(smoothFrame))));
    };

    const loadFrame = (index: number, onReady?: () => void) => {
      if (isDisposed || index < 0 || index >= FRAME_COUNT || queued[index]) {
        return;
      }
      queued[index] = 1;
      const img = new Image();
      img.decoding = 'async';
      img.src = SCROLL_FRAMES[index];
      img.onload = () => {
        if (isDisposed) {
          return;
        }
        images[index] = img;
        loaded[index] = 1;
        if (lastDrawnIndex === -1 || Math.round(smoothFrame) === index) {
          drawFrame(Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(smoothFrame))));
        }
        onReady?.();
      };
      img.onerror = () => {
        onReady?.();
      };
    };

    // Prioritize early hero frames + evenly spaced keyframes + fill remaining frames quickly
    const loadQueue: number[] = [];
    for (let i = 0; i < Math.min(12, FRAME_COUNT); i += 1) {
      loadQueue.push(i);
    }
    for (let i = 12; i < FRAME_COUNT; i += 6) {
      loadQueue.push(i);
    }
    if (!loadQueue.includes(FRAME_COUNT - 1)) {
      loadQueue.push(FRAME_COUNT - 1);
    }
    for (let i = 0; i < FRAME_COUNT; i += 1) {
      if (!loadQueue.includes(i)) {
        loadQueue.push(i);
      }
    }

    let queueCursor = 0;
    const drainBatch = () => {
      if (isDisposed || isReducedMotion || queueCursor >= loadQueue.length) {
        return;
      }
      const batchSize = queueCursor < 32 ? 8 : 6;
      let pending = 0;
      const next = () => {
        pending -= 1;
        if (pending <= 0 && !isDisposed && queueCursor < loadQueue.length) {
          loadTimerId = window.setTimeout(drainBatch, 12);
        }
      };

      for (let i = 0; i < batchSize && queueCursor < loadQueue.length; i += 1) {
        const idx = loadQueue[queueCursor];
        queueCursor += 1;
        if (!queued[idx]) {
          pending += 1;
          loadFrame(idx, next);
        }
      }
      if (pending === 0 && queueCursor < loadQueue.length) {
        loadTimerId = window.setTimeout(drainBatch, 12);
      }
    };

    loadFrame(0);
    if (!isReducedMotion) {
      drainBatch();
    }

    const tick = () => {
      if (isDisposed) {
        rafId = null;
        return;
      }

      // Snappy response for fluid frame-by-frame sync with zero laggy float
      const delta = targetFrame - smoothFrame;
      if (Math.abs(delta) < 0.08) {
        smoothFrame = targetFrame;
      } else {
        smoothFrame += delta * 0.28;
      }

      const frameIndex = Math.min(
        FRAME_COUNT - 1,
        Math.max(0, Math.round(smoothFrame)),
      );
      if (frameIndex !== lastDrawnIndex) {
        drawFrame(frameIndex);
      }

      if (Math.abs(targetFrame - smoothFrame) >= 0.08) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onScroll = () => {
      targetFrame = getScrollFrame();
      if (isReducedMotion) {
        if (lastDrawnIndex !== 0) {
          drawFrame(0);
        }
        return;
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      isReducedMotion = event.matches;
      onScroll();
    };

    targetFrame = getScrollFrame();
    smoothFrame = targetFrame;
    updateCanvasSize();

    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', updateCanvasSize, {passive: true});
    window.addEventListener('resize', onScroll, {passive: true});
    reducedMotionQuery.addEventListener('change', onMotionChange);

    return () => {
      isDisposed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (loadTimerId !== null) {
        window.clearTimeout(loadTimerId);
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateCanvasSize);
      window.removeEventListener('resize', onScroll);
      reducedMotionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#FFD6E7] dark:bg-[#0E0B14]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Static crisp tonal layer — zero blur, zero scroll fading transitions */}
      <div className="absolute inset-0 bg-[#FFF5F9]/28 dark:bg-[#0E0B14]/76" />
    </div>
  );
}
