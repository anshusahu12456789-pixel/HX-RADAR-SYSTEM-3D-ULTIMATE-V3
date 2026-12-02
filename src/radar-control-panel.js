export function createRadarControlPanel(options = {}) {
  const {
    scanController,
    sweepController,
    rangeController,
    sendCommand,
    logEvent
  } = options;

  if (
    !scanController ||
    !sweepController ||
    !rangeController ||
    typeof sendCommand !== "function"
  ) {
    throw new Error(
      "Radar controllers and command sender are required"
    );
  }

  let mode = "AUTO";
  let running = false;

  async function execute(name, action) {
    try {
      const result = await action();

      if (result === false) {
        throw new Error("Operation was rejected");
      }

      if (typeof logEvent === "function") {
        logEvent(`Radar control: ${name}`, "CONTROL");
      }

      return true;
    } catch (error) {
      if (typeof logEvent === "function") {
        logEvent(
          `${name} failed: ${error.message}`,
          "ERROR"
        );
      }

      return false;
    }
  }

  function start() {
    return execute("START", async () => {
      await sendCommand("RADAR_START");
      running = true;
      sweepController.resume();
      return true;
    });
  }

  function stop() {
    return execute("STOP", async () => {
      await sendCommand("RADAR_STOP");
      running = false;
      sweepController.pause();
      return true;
    });
  }

  function setMode(value) {
    if (!["AUTO", "MANUAL"].includes(value)) {
      return Promise.resolve(false);
    }

    return execute(value, async () => {
      await scanController.setMode(value);
      mode = value;
      return true;
    });
  }

  function setDirection(value) {
    const directions = {
      LEFT: "RADAR_LEFT",
      RIGHT: "RADAR_RIGHT",
      CENTRE: "RADAR_CENTRE"
    };

    if (!directions[value]) {
      return Promise.resolve(false);
    }

    return execute(value, async () => {
      await sendCommand(directions[value]);

      if (value === "LEFT") {
        sweepController.rotateLeft();
      }

      if (value === "RIGHT") {
        sweepController.rotateRight();
      }

      return true;
    });
  }

  function setSweepSpeed(value) {
    sweepController.setSpeed(value);
  }

  function setRange(value) {
    return rangeController.setRange(value);
  }

  function getState() {
    return {
      mode,
      running,
      sweep: sweepController.getState(),
      range: rangeController.getState()
    };
  }

  return {
    start,
    stop,
    setMode,
    setDirection,
    setSweepSpeed,
    setRange,
    getState
  };
    }
