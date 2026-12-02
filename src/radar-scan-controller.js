export function createRadarScanController(options = {}) {
  const sendCommand = options.sendCommand;

  if (typeof sendCommand !== "function") {
    throw new TypeError(
      "A sendCommand function is required"
    );
  }

  let mode = "AUTO";
  let scanning = false;
  let direction = "CENTRE";

  const listeners = new Set();

  function getState() {
    return {
      mode,
      scanning,
      direction
    };
  }

  function notify() {
    const state = getState();

    for (const listener of listeners) {
      try {
        listener(state);
      } catch (error) {
        console.error(
          "Radar scan listener failed:",
          error
        );
      }
    }
  }

  async function execute(command, update) {
    await sendCommand(command);

    update();
    notify();

    return getState();
  }

  function setMode(nextMode) {
    const value = String(nextMode).toUpperCase();

    if (!["AUTO", "MANUAL"].includes(value)) {
      throw new Error("Invalid radar mode");
    }

    return execute(
      `RADAR_${value}`,
      () => {
        mode = value;
        scanning = value === "AUTO";
      }
    );
  }

  function start() {
    return execute("RADAR_START", () => {
      scanning = true;
    });
  }

  function stop() {
    return execute("RADAR_STOP", () => {
      scanning = false;
    });
  }

  function move(nextDirection) {
    const value = String(nextDirection).toUpperCase();

    const commands = {
      LEFT: "RADAR_LEFT",
      RIGHT: "RADAR_RIGHT",
      CENTRE: "RADAR_CENTRE"
    };

    if (!commands[value]) {
      throw new Error("Invalid radar direction");
    }

    return execute(commands[value], () => {
      direction = value;
      mode = "MANUAL";
    });
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError(
        "A listener function is required"
      );
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  function reset() {
    mode = "AUTO";
    scanning = false;
    direction = "CENTRE";
    notify();
  }

  function dispose() {
    listeners.clear();
  }

  return {
    setMode,
    start,
    stop,
    move,
    getState,
    subscribe,
    reset,
    dispose
  };
}
