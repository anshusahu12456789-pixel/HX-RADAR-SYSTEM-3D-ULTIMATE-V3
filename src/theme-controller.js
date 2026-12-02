export function createThemeController(options = {}) {
  const root = options.root || document.documentElement;

  let currentTheme = "dark";

  const listeners = new Set();

  function applyTheme(theme) {
    root.dataset.theme = theme;
    currentTheme = theme;

    notify();
  }

  function notify() {
    for (const listener of listeners) {
      try {
        listener(currentTheme);
      } catch (error) {
        console.error("Theme listener failed:", error);
      }
    }
  }

  function setTheme(theme) {
    if (theme !== "dark" && theme !== "light") {
      return false;
    }

    applyTheme(theme);
    return true;
  }

  function toggleTheme() {
    setTheme(
      currentTheme === "dark" ? "light" : "dark"
    );

    return currentTheme;
  }

  function getTheme() {
    return currentTheme;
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

  applyTheme(currentTheme);

  return {
    setTheme,
    toggleTheme,
    getTheme,
    subscribe
  };
}
