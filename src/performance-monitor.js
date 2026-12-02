export function createPerformanceMonitor(options = {}) {
  const updateInterval = options.updateInterval || 1000;

  let frameCount = 0;
  let lastTime = performance.now();
  let lastFrameTime = lastTime;

  let fps = 0;
  let frameTime = 0;
  let averageFps = 0;

  let totalFrames = 0;
  let totalElapsed = 0;

  const listeners = new Set();

  function recordFrame(timestamp = performance.now()) {
    frameCount++;
    totalFrames++;

    frameTime = timestamp - lastFrameTime;
    lastFrameTime = timestamp;
  }

  function update() {
    const now = performance.now();
    const elapsed = now - lastTime;

    if (elapsed < updateInterval) return;

    fps = Math.round(frameCount * 1000 / elapsed);

    totalElapsed += elapsed;

    averageFps = totalElapsed > 0
      ? Math.round(totalFrames * 1000 / totalElapsed)
      : 0;

    frameCount = 0;
    lastTime = now;

    const result = getMetrics();

    for (const listener of listeners) {
      try {
        listener(result);
      } catch (error) {
        console.error("Performance listener failed:", error);
      }
    }
  }

  function getMetrics() {
    let status = "GOOD";

    if (fps < 25) {
      status = "LOW";
    } else if (fps < 45) {
      status = "MODERATE";
    }

    return {
      fps,
      frameTime: Number(frameTime.toFixed(2)),
      averageFps,
      status
    };
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  function reset() {
    frameCount = 0;
    totalFrames = 0;
    totalElapsed = 0;

    fps = 0;
    frameTime = 0;
    averageFps = 0;

    lastTime = performance.now();
    lastFrameTime = lastTime;
  }

  function dispose() {
    listeners.clear();
  }

  return {
    recordFrame,
    update,
    getMetrics,
    subscribe,
    reset,
    dispose
  };
        }
