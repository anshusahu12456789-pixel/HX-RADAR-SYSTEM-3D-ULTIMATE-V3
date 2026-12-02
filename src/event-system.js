export function createEventSystem(options = {}) {
  const maxEvents = options.maxEvents || 200;

  const events = [];
  const listeners = new Set();

  function createEvent(message, type = "INFO") {
    const event = {
      id: `${Date.now()}-${events.length}`,
      message: String(message),
      type: String(type).toUpperCase(),
      timestamp: Date.now()
    };

    events.push(event);

    if (events.length > maxEvents) {
      events.shift();
    }

    notify(event);

    return event;
  }

  function notify(event) {
    for (const listener of listeners) {
      try {
        listener({ ...event });
      } catch (error) {
        console.error("Event listener failed:", error);
      }
    }
  }

  function info(message) {
    return createEvent(message, "INFO");
  }

  function success(message) {
    return createEvent(message, "SUCCESS");
  }

  function warning(message) {
    return createEvent(message, "WARNING");
  }

  function error(message) {
    return createEvent(message, "ERROR");
  }

  function getEvents() {
    return events.map(event => ({ ...event }));
  }

  function clear() {
    events.length = 0;

    notify({
      id: "clear",
      message: "Event history cleared",
      type: "INFO",
      timestamp: Date.now()
    });
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  function dispose() {
    listeners.clear();
  }

  return {
    createEvent,
    info,
    success,
    warning,
    error,
    getEvents,
    clear,
    subscribe,
    dispose
  };
      }
