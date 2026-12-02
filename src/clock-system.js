export function initializeClock(getElement) {
  const dateElement = getElement("system-date");
  const clockElement = getElement("system-clock");

  function updateClock() {
    const now = new Date();

    if (dateElement) {
      dateElement.textContent = now.toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }
      );
    }

    if (clockElement) {
      clockElement.textContent = now.toLocaleTimeString(
        "en-IN",
        {
          hour12: false
        }
      );
    }
  }

  updateClock();

  const interval = setInterval(updateClock, 1000);

  return {
    stop() {
      clearInterval(interval);
    }
  };
}

export function createEventLogger(getElement) {
  const logElement = getElement("event-log");

  function logEvent(message, type = "INFO") {
    if (!logElement) return;

    const entry = document.createElement("p");
    const timestamp = new Date().toLocaleTimeString("en-IN");

    entry.textContent = `[${timestamp}] [${type}] ${message}`;

    logElement.appendChild(entry);
    logElement.scrollTop = logElement.scrollHeight;
  }

  function clearLog() {
    if (logElement) {
      logElement.replaceChildren();
    }
  }

  return {
    logEvent,
    clearLog
  };
}
