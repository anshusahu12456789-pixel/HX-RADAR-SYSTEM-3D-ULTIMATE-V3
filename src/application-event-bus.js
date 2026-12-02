export function createApplicationEventBus() {
  const listeners = new Map();

  function on(eventName, callback) {
    if (
      typeof eventName !== "string" ||
      !eventName.trim()
    ) {
      throw new TypeError(
        "A valid event name is required"
      );
    }

    if (typeof callback !== "function") {
      throw new TypeError(
        "An event callback is required"
      );
    }

    if (!listeners.has(eventName)) {
      listeners.set(eventName, new Set());
    }

    listeners.get(eventName).add(callback);

    return () => {
      off(eventName, callback);
    };
  }

  function once(eventName, callback) {
    let unsubscribe;

    const wrapper = data => {
      unsubscribe();
      callback(data);
    };

    unsubscribe = on(eventName, wrapper);

    return unsubscribe;
  }

  function off(eventName, callback) {
    const eventListeners = listeners.get(eventName);

    if (!eventListeners) return false;

    const removed = eventListeners.delete(callback);

    if (eventListeners.size === 0) {
      listeners.delete(eventName);
    }

    return removed;
  }

  function emit(eventName, data = null) {
    const eventListeners = listeners.get(eventName);

    if (!eventListeners) return 0;

    let delivered = 0;

    for (const callback of [...eventListeners]) {
      try {
        callback(data);
        delivered++;
      } catch (error) {
        console.error(
          `Event handler failed for ${eventName}:`,
          error
        );
      }
    }

    return delivered;
  }

  function clear(eventName) {
    if (eventName) {
      listeners.delete(eventName);
      return;
    }

    listeners.clear();
  }

  function getEventNames() {
    return [...listeners.keys()];
  }

  return {
    on,
    once,
    off,
    emit,
    clear,
    getEventNames
  };
      }
