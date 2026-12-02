export function createSerialController(options = {}) {
  const bridge = options.bridge || window.hxRadar?.serial;

  if (!bridge) {
    throw new Error("HX Radar serial bridge is unavailable");
  }

  let connected = false;
  let connecting = false;
  let selectedPort = null;

  const listeners = new Map();

  function notify(event, data) {
    const callbacks = listeners.get(event);

    if (!callbacks) return;

    for (const callback of callbacks) {
      try {
        callback(data);
      } catch (error) {
        console.error("Serial event callback failed:", error);
      }
    }
  }

  function subscribe(event, callback) {
    if (typeof callback !== "function") {
      throw new TypeError("A callback function is required");
    }

    if (!listeners.has(event)) {
      listeners.set(event, new Set());
    }

    listeners.get(event).add(callback);

    return () => {
      listeners.get(event)?.delete(callback);
    };
  }

  async function listPorts() {
    try {
      const ports = await bridge.listPorts();

      notify("ports", ports);

      return ports;
    } catch (error) {
      notify("error", error.message);
      throw error;
    }
  }

  async function connect(portPath, baudRate = 9600) {
    if (connected || connecting) {
      throw new Error("Serial connection is already active");
    }

    if (!portPath) {
      throw new Error("Select a COM port first");
    }

    connecting = true;
    selectedPort = portPath;

    notify("connecting", {
      port: portPath,
      baudRate
    });

    try {
      const result = await bridge.connect({
        path: portPath,
        baudRate
      });

      if (!result || result.success !== true) {
        throw new Error(
          result?.error || "Unable to connect to serial port"
        );
      }

      connected = true;

      notify("connected", {
        port: portPath,
        baudRate
      });

      return result;
    } catch (error) {
      connected = false;
      selectedPort = null;

      notify("error", error.message);

      throw error;
    } finally {
      connecting = false;
    }
  }

  async function disconnect() {
    if (!connected && !connecting) return;

    try {
      await bridge.disconnect();

      notify("disconnected", {
        port: selectedPort
      });
    } catch (error) {
      notify("error", error.message);
      throw error;
    } finally {
      connected = false;
      connecting = false;
      selectedPort = null;
    }
  }

  async function send(command) {
    if (!connected) {
      throw new Error("Serial port is not connected");
    }

    if (typeof command !== "string" || !command.trim()) {
      throw new Error("A valid command is required");
    }

    const result = await bridge.write(command.trim());

    if (!result || result.success !== true) {
      throw new Error(
        result?.error || "Serial command could not be sent"
      );
    }

    return result;
  }

  function getStatus() {
    return {
      connected,
      connecting,
      port: selectedPort
    };
  }

  const unsubscribeData = bridge.onData(data => {
    notify("data", data);
  });

  const unsubscribeStatus = bridge.onStatus(data => {
    if (data?.connected === false) {
      connected = false;
      selectedPort = null;
    }

    notify("status", data);
  });

  const unsubscribeError = bridge.onError(data => {
    notify("error", data);
  });

  const unsubscribeSent = bridge.onSent(data => {
    notify("sent", data);
  });

  function dispose() {
    unsubscribeData?.();
    unsubscribeStatus?.();
    unsubscribeError?.();
    unsubscribeSent?.();

    listeners.clear();
  }

  return {
    listPorts,
    connect,
    disconnect,
    send,
    getStatus,
    subscribe,
    dispose
  };
    }
