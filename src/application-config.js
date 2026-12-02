const DEFAULT_CONFIG = {
  application: {
    name: "HX RADAR SYSTEM 3D ULTIMATE",
    version: "1.0.0",
    environment: "production"
  },

  serial: {
    baudRate: 9600,
    autoReconnect: false,
    connectionTimeout: 10000
  },

  radar: {
    maximumDistance: 20,
    minimumDistance: 0,
    defaultMode: "AUTO",
    historyLimit: 500,
    sweepSpeed: 1
  },

  display: {
    mode: "AIR_FORCE",
    theme: "DARK",
    brightness: 1
  },

  scenes: {
    earthRotationSpeed: 0.08,
    cloudRotationSpeed: 0.11,
    satelliteOrbitSpeed: 0.2,
    aircraftAnimationSpeed: 1,
    quality: "HIGH"
  },

  performance: {
    maximumFrameRate: 60,
    maximumLogEntries: 500,
    maximumChartPoints: 100
  }
};

export function createApplicationConfig(initialConfig = {}) {
  const config = structuredClone(DEFAULT_CONFIG);

  function merge(target, source) {
    for (const [key, value] of Object.entries(source)) {
      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        target[key] &&
        typeof target[key] === "object"
      ) {
        merge(target[key], value);
      } else {
        target[key] = value;
      }
    }
  }

  merge(config, initialConfig);

  function get() {
    return structuredClone(config);
  }

  function getSection(section) {
    if (!Object.hasOwn(config, section)) {
      throw new Error(
        `Unknown configuration section: ${section}`
      );
    }

    return structuredClone(config[section]);
  }

  function update(section, values) {
    if (!Object.hasOwn(config, section)) {
      throw new Error(
        `Unknown configuration section: ${section}`
      );
    }

    if (
      !values ||
      typeof values !== "object" ||
      Array.isArray(values)
    ) {
      throw new TypeError(
        "Configuration update must be an object"
      );
    }

    merge(config[section], values);

    return getSection(section);
  }

  function reset() {
    for (const key of Object.keys(config)) {
      delete config[key];
    }

    merge(config, DEFAULT_CONFIG);

    return get();
  }

  return {
    get,
    getSection,
    update,
    reset
  };
}
