export function createApplicationState() {
  const state = {
    application: {
      started: false,
      status: "INITIALIZING",
      uptime: 0
    },

    connection: {
      connected: false,
      port: null,
      baudRate: 9600,
      lastReceived: null
    },

    radar: {
      mode: "AUTO",
      distance: null,
      angle: null,
      detectionCount: 0,
      observationCount: 0
    },

    hardware: {
      redLED: false,
      greenLED: false,
      yellowLED: false,
      buzzer: false,
      servoMode: "STOP"
    },

    display: {
      mode: "AIR_FORCE",
      theme: "DARK"
    },

    scenes: {
      earth: true,
      satellite: true,
      aircraft: true,
      radar: true
    }
  };

  const listeners = new Set();

  function getState() {
    return structuredClone(state);
  }

  function update(section, values) {
    if (!Object.hasOwn(state, section)) {
      throw new Error(
        `Unknown application state section: ${section}`
      );
    }

    if (
      !values ||
      typeof values !== "object" ||
      Array.isArray(values)
    ) {
      throw new TypeError(
        "State updates must be an object"
      );
    }

    Object.assign(state[section], values);

    const snapshot = getState();

    for (const listener of listeners) {
      listener(snapshot, section);
    }

    return snapshot;
  }

  function subscribe(callback) {
    if (typeof callback !== "function") {
      throw new TypeError(
        "A callback function is required"
      );
    }

    listeners.add(callback);

    return () => {
      listeners.delete(callback);
    };
  }

  function reset() {
    state.application.started = false;
    state.application.status = "INITIALIZING";
    state.application.uptime = 0;

    state.connection.connected = false;
    state.connection.port = null;
    state.connection.lastReceived = null;

    state.radar.distance = null;
    state.radar.angle = null;
    state.radar.detectionCount = 0;
    state.radar.observationCount = 0;

    state.hardware.redLED = false;
    state.hardware.greenLED = false;
    state.hardware.yellowLED = false;
    state.hardware.buzzer = false;
    state.hardware.servoMode = "STOP";

    const snapshot = getState();

    for (const listener of listeners) {
      listener(snapshot, "reset");
    }
  }

  return {
    getState,
    update,
    subscribe,
    reset
  };
    }
