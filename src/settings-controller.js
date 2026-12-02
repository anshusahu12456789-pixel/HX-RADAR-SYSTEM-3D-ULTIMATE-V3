const DEFAULT_SETTINGS = {
  displayMode: "airforce",
  theme: "dark",
  radarSpeed: 1,
  animationSpeed: 1,
  soundEnabled: true
};

export function createSettingsController() {
  let settings = { ...DEFAULT_SETTINGS };

  const listeners = new Set();

  function notify() {
    const current = getSettings();

    for (const listener of listeners) {
      try {
        listener(current);
      } catch (error) {
        console.error("Settings listener failed:", error);
      }
    }
  }

  function update(key, value) {
    if (!Object.prototype.hasOwnProperty.call(
      DEFAULT_SETTINGS,
      key
    )) {
      return false;
    }

    if (key === "displayMode") {
      if (!["airforce", "navy", "thermal", "robotic"].includes(value)) {
        return false;
      }
    }

    if (key === "theme") {
      if (!["dark", "light"].includes(value)) {
        return false;
      }
    }

    if (key === "radarSpeed" || key === "animationSpeed") {
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0.25 ||
        value > 3
      ) {
        return false;
      }
    }

    if (key === "soundEnabled") {
      if (typeof value !== "boolean") {
        return false;
      }
    }

    settings[key] = value;

    notify();

    return true;
  }

  function getSettings() {
    return { ...settings };
  }

  function reset() {
    settings = { ...DEFAULT_SETTINGS };

    notify();

    return getSettings();
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  return {
    update,
    getSettings,
    reset,
    subscribe
  };
}
