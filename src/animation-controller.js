export function createAnimationController() {
  const systems = new Map();

  let running = true;
  let previousTime = 0;
  let animationFrame = null;

  function register(name, updateFunction) {
    if (
      typeof name !== "string" ||
      typeof updateFunction !== "function"
    ) {
      throw new TypeError(
        "A name and update function are required"
      );
    }

    systems.set(name, updateFunction);

    return () => systems.delete(name);
  }

  function animate(currentTime) {
    if (!running) return;

    const deltaTime = previousTime
      ? Math.min((currentTime - previousTime) / 1000, 0.05)
      : 0;

    previousTime = currentTime;

    for (const updateFunction of systems.values()) {
      try {
        updateFunction(deltaTime, currentTime);
      } catch (error) {
        console.error("Animation update failed:", error);
      }
    }

    animationFrame = requestAnimationFrame(animate);
  }

  function start() {
    if (running && animationFrame !== null) return;

    running = true;
    previousTime = 0;
    animationFrame = requestAnimationFrame(animate);
  }

  function stop() {
    running = false;

    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  }

  function clear() {
    systems.clear();
  }

  start();

  return {
    register,
    start,
    stop,
    clear,
    get size() {
      return systems.size;
    }
  };
}
