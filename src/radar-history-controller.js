export function createRadarHistoryController(options = {}) {
  const maximumEntries = Math.max(
    1,
    options.maximumEntries ?? 500
  );

  const history = [];

  function addObservation(reading) {
    if (
      !reading ||
      !Number.isFinite(reading.distance) ||
      !Number.isFinite(reading.angle)
    ) {
      return false;
    }

    const observation = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      distance: reading.distance,
      angle: reading.angle,
      detection: Boolean(reading.detection)
    };

    history.push(observation);

    if (history.length > maximumEntries) {
      history.shift();
    }

    return observation;
  }

  function getHistory(limit = maximumEntries) {
    const safeLimit = Math.max(
      0,
      Math.floor(limit)
    );

    return history.slice(-safeLimit);
  }

  function getLatest() {
    return history.length
      ? { ...history[history.length - 1] }
      : null;
  }

  function getCount() {
    return history.length;
  }

  function clear() {
    history.length = 0;
  }

  return {
    addObservation,
    getHistory,
    getLatest,
    getCount,
    clear
  };
}
