export function createCommandController(options = {}) {
  const sendCommand = options.sendCommand;

  if (typeof sendCommand !== "function") {
    throw new TypeError("A sendCommand function is required");
  }

  const allowedCommands = new Set([
    "RED_ON",
    "RED_OFF",
    "GREEN_ON",
    "GREEN_OFF",
    "YELLOW_ON",
    "YELLOW_OFF",
    "BUZZER_ON",
    "BUZZER_OFF",
    "LEFT",
    "RIGHT",
    "CENTER",
    "RADAR_AUTO",
    "RADAR_MANUAL",
    "STOP",
    "STATUS"
  ]);

  const history = [];
  const listeners = new Set();

  let connected = false;

  function notify(event) {
    for (const listener of listeners) {
      try {
        listener(event);
      } catch (error) {
        console.error("Command listener failed:", error);
      }
    }
  }

  function setConnected(value) {
    connected = Boolean(value);

    notify({
      type: "connection",
      connected
    });
  }

  async function execute(command) {
    if (!allowedCommands.has(command)) {
      throw new Error(`Unsupported command: ${command}`);
    }

    if (!connected) {
      throw new Error("Arduino is not connected");
    }

    const entry = {
      command,
      timestamp: Date.now(),
      status: "sending"
    };

    history.push(entry);

    try {
      const result = await sendCommand(command);

      entry.status = "sent";

      notify({
        type: "sent",
        entry,
        result
      });

      return result;
    } catch (error) {
      entry.status = "failed";
      entry.error = error.message;

      notify({
        type: "error",
        entry,
        error
      });

      throw error;
    }
  }

  function acknowledge(command) {
    const entry = [...history]
      .reverse()
      .find(item =>
        item.command === command &&
        item.status === "sent"
      );

    if (!entry) return false;

    entry.status = "acknowledged";

    notify({
      type: "acknowledged",
      entry
    });

    return true;
  }

  function getHistory() {
    return history.map(entry => ({ ...entry }));
  }

  function clearHistory() {
    history.length = 0;

    notify({
      type: "history-cleared"
    });
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  return {
    execute,
    acknowledge,
    setConnected,
    getHistory,
    clearHistory,
    subscribe
  };
      }
