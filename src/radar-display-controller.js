export function createRadarDisplayController(options = {}) {
  const themes = {
    airforce: {
      background: "#03110d",
      grid: "#00ff99",
      sweep: "#00ff99",
      detection: "#ff4545"
    },

    navy: {
      background: "#03101c",
      grid: "#32aaff",
      sweep: "#32aaff",
      detection: "#ffcc44"
    },

    thermal: {
      background: "#1b0903",
      grid: "#ff8a24",
      sweep: "#ffb347",
      detection: "#ff3030"
    },

    robotic: {
      background: "#12051d",
      grid: "#c16cff",
      sweep: "#c16cff",
      detection: "#ff55bb"
    }
  };

  let currentTheme = options.theme ?? "airforce";

  let settings = {
    showGrid: true,
    showSweep: true,
    showDetections: true,
    brightness: 1
  };

  function setTheme(name) {
    if (!themes[name]) return false;

    currentTheme = name;
    return true;
  }

  function setVisibility(name, visible) {
    if (
      ![
        "showGrid",
        "showSweep",
        "showDetections"
      ].includes(name)
    ) {
      return false;
    }

    settings[name] = Boolean(visible);
    return true;
  }

  function setBrightness(value) {
    if (!Number.isFinite(value)) return false;

    settings.brightness = Math.max(
      0.2,
      Math.min(value, 2)
    );

    return true;
  }

  function getTheme() {
    return { ...themes[currentTheme] };
  }

  function getSettings() {
    return {
      ...settings,
      theme: currentTheme
    };
  }

  function getConfiguration() {
    return {
      theme: currentTheme,
      colors: getTheme(),
      ...settings
    };
  }

  return {
    setTheme,
    setVisibility,
    setBrightness,
    getTheme,
    getSettings,
    getConfiguration
  };
}
