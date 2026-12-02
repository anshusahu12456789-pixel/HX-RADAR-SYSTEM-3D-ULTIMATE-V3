export function createRadarDataController(options = {}) {
  const maxHistory = options.maxHistory || 100;

  let latestReading = null;
  let detectionCount = 0;

  const history = [];
  const listeners = new Set();

  function notify(event) {
    for (const listener of listeners) {
      try {
        listener(event);
      } catch (error) {
        console.error("Radar data listener failed:", error);
      }
    }
  }

  function update(telemetry) {
    if (!telemetry || telemetry.type !== "telemetry") {
      return false;
    }

    const reading = {
      distance: telemetry.distance,
      angle: telemetry.angle,
      detection: telemetry.detection,
      timestamp: telemetry.timestamp || Date.now()
    };

    latestReading = reading;

    if (reading.detection === true) {
      detectionCount++;
      history.push(reading);

      if (history.length > maxHistory) {
        history.shift();
      }
    }

    notify({
      type: "reading",
      reading,
      detectionCount
    });

    return true;
  }

  function getLatest() {
    return latestReading
      ? { ...latestReading }
      : null;
  }

  function getHistory() {
    return history.map(item => ({ ...item }));
  }

  function getDetectionCount() {
    return detectionCount;
  }

  function clearHistory() {
    history.length = 0;
    detectionCount = 0;

    notify({
      type: "history-cleared",
      detectionCount
    });
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  function reset() {
    latestReading = null;
    history.length = 0;
    detectionCount = 0;

    notify({
      type: "reset",
      detectionCount
    });
  }

  return {
    update,
    getLatest,
    getHistory,
    getDetectionCount,
    clearHistory,
    subscribe,
    reset
  };
}
