export function createHardwareIntegrationController(options = {}) {
  const {
    serialController,
    commandController,
    radarControlPanel,
    logEvent
  } = options;

  if (!serialController || !commandController) {
    throw new Error(
      "Serial and command controllers are required"
    );
  }

  let connected = false;
  let commandCount = 0;

  function report(message, type = "INFO") {
    if (typeof logEvent === "function") {
      logEvent(message, type);
    }
  }

  async function connect(settings) {
    try {
      const result = await serialController.connect(settings);

      connected = Boolean(result);

      report(
        connected
          ? "Hardware connection established"
          : "Hardware connection failed",
        connected ? "INFO" : "WARNING"
      );

      return connected;
    } catch (error) {
      connected = false;
      report(error.message, "ERROR");
      return false;
    }
  }

  async function disconnect() {
    try {
      await serialController.disconnect();
      connected = false;

      report("Hardware disconnected");

      return true;
    } catch (error) {
      report(error.message, "ERROR");
      return false;
    }
  }

  async function sendCommand(command, value) {
    if (!connected) {
      report(
        "Command rejected: hardware is disconnected",
        "WARNING"
      );

      return false;
    }

    try {
      const result = await commandController.execute(
        command,
        value
      );

      if (result === false) {
        return false;
      }

      commandCount++;

      return true;
    } catch (error) {
      report(
        `Hardware command failed: ${error.message}`,
        "ERROR"
      );

      return false;
    }
  }

  async function setLED(color, enabled) {
    const commands = {
      red: enabled ? "RED_ON" : "RED_OFF",
      green: enabled ? "GREEN_ON" : "GREEN_OFF",
      yellow: enabled ? "YELLOW_ON" : "YELLOW_OFF"
    };

    const command = commands[color];

    if (!command) {
      throw new Error("Unsupported LED color");
    }

    return sendCommand(command);
  }

  async function setBuzzer(enabled) {
    return sendCommand(
      enabled ? "BUZZER_ON" : "BUZZER_OFF"
    );
  }

  async function controlServo(direction) {
    const allowed = [
      "SERVO_LEFT",
      "SERVO_RIGHT",
      "SERVO_CENTER",
      "SERVO_AUTO",
      "SERVO_STOP"
    ];

    if (!allowed.includes(direction)) {
      throw new Error("Unsupported servo command");
    }

    return sendCommand(direction);
  }

  async function controlRadar(mode) {
    if (!radarControlPanel) {
      throw new Error("Radar control panel is unavailable");
    }

    return radarControlPanel.setMode(mode);
  }

  function getStatus() {
    return {
      connected,
      commandCount
    };
  }

  return {
    connect,
    disconnect,
    sendCommand,
    setLED,
    setBuzzer,
    controlServo,
    controlRadar,
    getStatus
  };
}
