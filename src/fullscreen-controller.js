export function createFullscreenController(options = {}) {
  const target = options.target || document.documentElement;

  const listeners = new Set();

  function isFullscreen() {
    return Boolean(document.fullscreenElement);
  }

  async function enter() {
    if (isFullscreen()) return true;

    try {
      await target.requestFullscreen();
      return true;
    } catch (error) {
      console.error("Unable to enter fullscreen:", error);
      return false;
    }
  }

  async function exit() {
    if (!isFullscreen()) return true;

    try {
      await document.exitFullscreen();
      return true;
    } catch (error) {
      console.error("Unable to exit fullscreen:", error);
      return false;
    }
  }

  async function toggle() {
    return isFullscreen()
      ? exit()
      : enter();
  }

  function notify() {
    const status = isFullscreen();

    for (const listener of listeners) {
      try {
        listener(status);
      } catch (error) {
        console.error("Fullscreen listener failed:", error);
      }
    }
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  document.addEventListener(
    "fullscreenchange",
    notify
  );

  function dispose() {
    document.removeEventListener(
      "fullscreenchange",
      notify
    );

    listeners.clear();

    if (isFullscreen()) {
      exit();
    }
  }

  return {
    enter,
    exit,
    toggle,
    isFullscreen,
    subscribe,
    dispose
  };
        }
