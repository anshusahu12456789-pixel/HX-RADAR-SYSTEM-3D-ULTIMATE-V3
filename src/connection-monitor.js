export function createConnectionMonitor(options = {}) {
  const sendCommand = options.sendCommand;
  const timeoutDuration = options.timeoutDuration || 5000;

  if (typeof sendCommand !== "function") {
    throw new TypeError("A sendCommand function is required");
  }

  let state = "disconnected";
  let timeout = null;

  const listeners = new Set();

  function notify() {
    const result = {
      state,
      connected: state === "connected"
    };

    for (const listener of listeners) {
      try {
        listener(result);
      } catch (error) {
        console.error("Connection monitor listener failed:", error);
      }
    }
  }

  function clearTimer() {
    if (timeout !== null) {
      clearTimeout(timeout);
      timeout = null;
    }
  }

  async function start() {
    clearTimer();

    state = "checking";
    notify();

    try {
      await sendCommand("STATUS");

      timeout = setTimeout(() => {
        if (state === "checking") {
          state = "timeout";
          notify();
        }
      }, timeoutDuration);

      return true;
    } catch (error) {
      state = "error";
      notify();

      return false;
    }
  }

  function handleMessage(message) {
    if (!message || state !== "checking") {
      return false;
    }

    if (
      message.type === "ready" ||
      message.type === "status"
    ) {
      clearTimer();

      state = "connected";
      notify();

      return true;
    }

    return false;
  }

  function disconnect() {
    clearTimer();

    state = "disconnected";
    notify();
  }

  function getStatus() {
    return {
      state,
      connected: state === "connected"
    };
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  function dispose() {
    clearTimer();
    listeners.clear();
    state = "disconnected";
  }

  return {
    start,
    handleMessage,
    disconnect,
    getStatus,
    subscribe,
    dispose
  };
}
