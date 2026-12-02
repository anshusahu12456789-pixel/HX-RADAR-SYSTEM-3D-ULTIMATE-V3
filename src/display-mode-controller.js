export function createDisplayModeController(options = {}) {
  const root = options.root || document.body;

  const modes = {
    airforce: {
      name: "Air Force",
      color: "#00ff99"
    },

    navy: {
      name: "Navy",
      color: "#00aaff"
    },

    thermal: {
      name: "Thermal",
      color: "#ff8c32"
    },

    robotic: {
      name: "Robotic",
      color: "#bd78ff"
    }
  };

  let currentMode = "airforce";

  const listeners = new Set();

  function notify() {
    const mode = getCurrentMode();

    for (const listener of listeners) {
      try {
        listener(mode);
      } catch (error) {
        console.error("Display mode listener failed:", error);
      }
    }
  }

  function setMode(name) {
    if (!Object.prototype.hasOwnProperty.call(modes, name)) {
      return false;
    }

    currentMode = name;

    root.dataset.mode = name;
    root.style.setProperty(
      "--accent",
      modes[name].color
    );

    notify();

    return true;
  }

  function getCurrentMode() {
    return {
      id: currentMode,
      ...modes[currentMode]
    };
  }

  function getModes() {
    return Object.entries(modes).map(([id, mode]) => ({
      id,
      ...mode
    }));
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  setMode(currentMode);

  return {
    setMode,
    getCurrentMode,
    getModes,
    subscribe
  };
}
